use anchor_lang::prelude::*;

declare_id!("FQWkQXqna4teNZxYVttBGxHSZGBjF5T4pbdP1LHzok1G");

// Estados de una tarea. Son u8 porque el patrón no permite enums.
const PENDIENTE: u8 = 0;
#[allow(dead_code)]
const EN_PROGRESO: u8 = 1;
const COMPLETADA: u8 = 2;

// Máximo de elementos por vector. Debe coincidir con los #[max_len(10)].
const MAX_ELEMENTOS: usize = 10;

///////////////////////////// PROGRAMA /////////////////////////////
#[program]
pub mod tareas {
    use super::*;

    //////////////////////////// INSTRUCCIONES ////////////////////////////

    ///////////////////////// crear_perfil /////////////////////////
    /// Crea la raíz. Solo tiene "crear": no se modifica ni se elimina.
    pub fn crear_perfil(ctx: Context<NuevoPerfil>, nombre: String) -> Result<()> {
        // Seeds ≤ 32 bytes: el nombre admite 30 como máximo (max_len de Perfil.nombre).
        require!(
            !nombre.trim().is_empty() && nombre.len() <= 30,
            Errores::TextoInvalido
        );

        let owner_key = ctx.accounts.owner.key();

        ctx.accounts.perfil.set_inner(Perfil {
            owner: owner_key,
            nombre: nombre.clone(),
            proyectos: Vec::new(),
            id_counter: 0,
        });

        msg!("Perfil creado: {} (owner: {})", nombre, owner_key);
        Ok(())
    }

    ///////////////////////// crear_proyecto /////////////////////////
    /// Crea un proyecto con id automático (id_counter + 1) y guarda su PDA en el perfil.
    // `_nombre` solo sirve para derivar la semilla del perfil.
    pub fn crear_proyecto(
        ctx: Context<NuevoProyecto>,
        _nombre: String,
        nombre_proyecto: String,
    ) -> Result<()> {
        require!(
            !nombre_proyecto.trim().is_empty() && nombre_proyecto.len() <= 30,
            Errores::TextoInvalido
        );
        // Sin este require, la transacción fallaría con un error poco claro al guardar la cuenta.
        require!(
            ctx.accounts.perfil.proyectos.len() < MAX_ELEMENTOS,
            Errores::LimiteAlcanzado
        );

        // Se lee la key del proyecto ANTES de tomar &mut del perfil (evita conflicto de préstamos).
        let proyecto_key = ctx.accounts.proyecto.key();

        let perfil = &mut ctx.accounts.perfil;
        // El id sale del contador del perfil y nunca se reutiliza, aunque se eliminen proyectos.
        perfil.id_counter = perfil
            .id_counter
            .checked_add(1)
            .ok_or(Errores::LimiteAlcanzado)?;
        let id_proyecto = perfil.id_counter;
        perfil.proyectos.push(proyecto_key);

        ctx.accounts.proyecto.set_inner(Proyecto {
            id_proyecto,
            nombre: nombre_proyecto.clone(),
            tareas: Vec::new(),
            total_tareas: 0,
            id_counter: 0,
        });

        msg!(
            "Proyecto {} creado: {} (PDA: {})",
            id_proyecto,
            nombre_proyecto,
            proyecto_key
        );
        Ok(())
    }

    ///////////////////////// eliminar_proyecto /////////////////////////
    /// Quita el proyecto del perfil y cierra la cuenta (la renta vuelve al owner).
    // `_nombre` e `_id_proyecto` solo sirven para derivar las semillas.
    pub fn eliminar_proyecto(
        ctx: Context<EliminarProyecto>,
        _nombre: String,
        _id_proyecto: u16,
    ) -> Result<()> {
        let proyecto_key = ctx.accounts.proyecto.key();

        // Para no dejar tareas huérfanas, el proyecto debe estar vacío.
        require!(
            ctx.accounts.proyecto.tareas.is_empty(),
            Errores::TieneTareas
        );
        require!(
            ctx.accounts.perfil.proyectos.contains(&proyecto_key),
            Errores::NoExiste
        );

        // Se quita del vector; id_counter NO baja para que los ids no se reutilicen.
        ctx.accounts.perfil.proyectos.retain(|k| *k != proyecto_key);

        msg!("Proyecto eliminado (PDA: {}). Renta devuelta al owner", proyecto_key);
        Ok(())
    }

    ///////////////////////// crear_tarea /////////////////////////
    /// Crea una tarea con id automático (id_counter del proyecto + 1) y guarda su PDA en el proyecto.
    // `_nombre` e `_id_proyecto` solo sirven para derivar las semillas de la cadena.
    pub fn crear_tarea(
        ctx: Context<NuevaTarea>,
        _nombre: String,
        _id_proyecto: u16,
        titulo: String,
    ) -> Result<()> {
        require!(
            !titulo.trim().is_empty() && titulo.len() <= 50,
            Errores::TextoInvalido
        );
        require!(
            ctx.accounts.proyecto.tareas.len() < MAX_ELEMENTOS,
            Errores::LimiteAlcanzado
        );

        // Se lee la key de la tarea ANTES de tomar &mut del proyecto (evita conflicto de préstamos).
        let tarea_key = ctx.accounts.tarea.key();

        let proyecto = &mut ctx.accounts.proyecto;
        proyecto.id_counter = proyecto
            .id_counter
            .checked_add(1)
            .ok_or(Errores::LimiteAlcanzado)?;
        let id_tarea = proyecto.id_counter;
        proyecto.tareas.push(tarea_key);
        proyecto.total_tareas = proyecto
            .total_tareas
            .checked_add(1)
            .ok_or(Errores::LimiteAlcanzado)?;

        ctx.accounts.tarea.set_inner(Tarea {
            id_tarea,
            titulo: titulo.clone(),
            estado: PENDIENTE,
        });

        msg!("Tarea {} creada: {} (PDA: {})", id_tarea, titulo, tarea_key);
        Ok(())
    }

    ///////////////////////// cambiar_estado /////////////////////////
    /// Modifica un solo campo de la tarea: estado (0 pendiente, 1 en progreso, 2 completada).
    // `_nombre`, `_id_proyecto` e `_id_tarea` solo sirven para derivar las semillas.
    pub fn cambiar_estado(
        ctx: Context<ModificarTarea>,
        _nombre: String,
        _id_proyecto: u16,
        _id_tarea: u16,
        nuevo_estado: u8,
    ) -> Result<()> {
        require!(nuevo_estado <= COMPLETADA, Errores::EstadoInvalido);

        let tarea = &mut ctx.accounts.tarea;
        let anterior = tarea.estado;
        tarea.estado = nuevo_estado;

        msg!(
            "Tarea {}: estado {} -> {}",
            tarea.id_tarea,
            anterior,
            nuevo_estado
        );
        Ok(())
    }

    ///////////////////////// eliminar_tarea /////////////////////////
    /// Quita la tarea del proyecto y cierra la cuenta (la renta vuelve al owner).
    /// Regla propia del programa: solo se puede eliminar una tarea completada.
    pub fn eliminar_tarea(
        ctx: Context<EliminarTarea>,
        _nombre: String,
        _id_proyecto: u16,
        _id_tarea: u16,
    ) -> Result<()> {
        let tarea_key = ctx.accounts.tarea.key();

        require!(
            ctx.accounts.tarea.estado == COMPLETADA,
            Errores::TareaNoCompletada
        );
        require!(
            ctx.accounts.proyecto.tareas.contains(&tarea_key),
            Errores::NoExiste
        );

        let proyecto = &mut ctx.accounts.proyecto;
        // Se quita del vector y se resta 1 al contador; id_counter NO baja (ids sin reutilizar).
        proyecto.tareas.retain(|k| *k != tarea_key);
        proyecto.total_tareas = proyecto
            .total_tareas
            .checked_sub(1)
            .ok_or(Errores::NoExiste)?;

        msg!("Tarea eliminada (PDA: {}). Renta devuelta al owner", tarea_key);
        Ok(())
    }
}

///////////////////////////// SEMILLAS /////////////////////////////
// Perfil (raíz)      <- [b"perfil", nombre, owner]
//  └─ Proyecto       <- [b"proyecto", perfil, id_proyecto]   id automático (contador en Perfil)
//      └─ Tarea      <- [b"tarea", proyecto, id_tarea]       id automático (contador en Proyecto)
//
// Los ids son u16 en little-endian (2 bytes).
// Unicidad: un owner no puede repetir el nombre de un perfil. Los ids se numeran solos.

///////////////////////////// CUENTAS /////////////////////////////

///////////////////////// Perfil /////////////////////////
#[account]
#[derive(InitSpace)]
pub struct Perfil {
    pub owner: Pubkey, // pub: necesario para has_one

    #[max_len(30)]
    pub nombre: String,

    #[max_len(10)]
    pub proyectos: Vec<Pubkey>, // PDAs de los proyectos abiertos

    pub id_counter: u16, // último id de proyecto asignado; solo sube
}

///////////////////////// Proyecto /////////////////////////
#[account]
#[derive(InitSpace)]
pub struct Proyecto {
    pub id_proyecto: u16, // guarda su propio id, igual que id_cliente en el template

    #[max_len(30)]
    pub nombre: String,

    #[max_len(10)]
    pub tareas: Vec<Pubkey>, // PDAs de las tareas abiertas

    pub total_tareas: u16, // tareas abiertas: +1 al crear, -1 al eliminar
    pub id_counter: u16,   // último id de tarea asignado; solo sube
}

///////////////////////// Tarea /////////////////////////
#[account]
#[derive(InitSpace)]
pub struct Tarea {
    pub id_tarea: u16, // guarda su propio id

    #[max_len(50)]
    pub titulo: String,

    pub estado: u8, // 0 pendiente, 1 en progreso, 2 completada
}

///////////////////////////// CONTEXTOS /////////////////////////////

///////////////////////// NuevoPerfil /////////////////////////
/// Instruccion: crear_perfil
#[derive(Accounts)]
#[instruction(nombre: String)]
pub struct NuevoPerfil<'info> {
    #[account(mut)] // mut: paga la creación de la cuenta (init)
    pub owner: Signer<'info>,

    #[account(
        init,
        payer = owner,
        space = Perfil::INIT_SPACE + 8,
        seeds = [b"perfil", nombre.as_bytes(), owner.key().as_ref()],
        bump
    )]
    pub perfil: Account<'info, Perfil>,

    pub system_program: Program<'info, System>,
}

///////////////////////// NuevoProyecto /////////////////////////
/// Instruccion: crear_proyecto
#[derive(Accounts)]
#[instruction(nombre: String)]
pub struct NuevoProyecto<'info> {
    #[account(mut)] // mut: paga la creación del proyecto (init)
    pub owner: Signer<'info>,

    #[account(
        mut, // mut: su vector y su contador cambian
        has_one = owner @ Errores::NoOwner,
        seeds = [b"perfil", nombre.as_bytes(), owner.key().as_ref()],
        bump
    )]
    pub perfil: Account<'info, Perfil>,

    #[account(
        init,
        payer = owner,
        space = Proyecto::INIT_SPACE + 8,
        // El id sale del contador del perfil, por eso no es argumento de la instrucción.
        seeds = [b"proyecto", perfil.key().as_ref(), (perfil.id_counter + 1).to_le_bytes().as_ref()],
        bump
    )]
    pub proyecto: Account<'info, Proyecto>,

    pub system_program: Program<'info, System>,
}

///////////////////////// EliminarProyecto /////////////////////////
/// Instruccion: eliminar_proyecto
#[derive(Accounts)]
#[instruction(nombre: String, id_proyecto: u16)]
pub struct EliminarProyecto<'info> {
    #[account(mut)] // mut: recibe la renta al cerrar el proyecto
    pub owner: Signer<'info>,

    #[account(
        mut, // mut: se quita el proyecto de su vector
        has_one = owner @ Errores::NoOwner,
        seeds = [b"perfil", nombre.as_bytes(), owner.key().as_ref()],
        bump
    )]
    pub perfil: Account<'info, Perfil>,

    #[account(
        mut,
        close = owner, // cierra la cuenta y devuelve la renta al owner
        seeds = [b"proyecto", perfil.key().as_ref(), id_proyecto.to_le_bytes().as_ref()],
        bump
    )]
    pub proyecto: Account<'info, Proyecto>,
}

///////////////////////// NuevaTarea /////////////////////////
/// Instruccion: crear_tarea
#[derive(Accounts)]
#[instruction(nombre: String, id_proyecto: u16)]
pub struct NuevaTarea<'info> {
    #[account(mut)] // mut: paga la creación de la tarea (init)
    pub owner: Signer<'info>,

    #[account(
        has_one = owner @ Errores::NoOwner, // sin mut: el perfil no cambia al crear una tarea
        seeds = [b"perfil", nombre.as_bytes(), owner.key().as_ref()],
        bump
    )]
    pub perfil: Account<'info, Perfil>,

    #[account(
        mut, // mut: su vector y sus contadores cambian
        seeds = [b"proyecto", perfil.key().as_ref(), id_proyecto.to_le_bytes().as_ref()],
        bump
    )]
    pub proyecto: Account<'info, Proyecto>,

    #[account(
        init,
        payer = owner,
        space = Tarea::INIT_SPACE + 8,
        // El id sale del contador del proyecto, por eso no es argumento de la instrucción.
        seeds = [b"tarea", proyecto.key().as_ref(), (proyecto.id_counter + 1).to_le_bytes().as_ref()],
        bump
    )]
    pub tarea: Account<'info, Tarea>,

    pub system_program: Program<'info, System>,
}

///////////////////////// ModificarTarea /////////////////////////
/// Instruccion: cambiar_estado
#[derive(Accounts)]
#[instruction(nombre: String, id_proyecto: u16, id_tarea: u16)]
pub struct ModificarTarea<'info> {
    pub owner: Signer<'info>, // sin mut: no paga ni recibe renta

    #[account(
        has_one = owner @ Errores::NoOwner, // sin mut: no cambia
        seeds = [b"perfil", nombre.as_bytes(), owner.key().as_ref()],
        bump
    )]
    pub perfil: Account<'info, Perfil>,

    #[account(
        seeds = [b"proyecto", perfil.key().as_ref(), id_proyecto.to_le_bytes().as_ref()],
        bump // sin mut: su vector y contadores no cambian
    )]
    pub proyecto: Account<'info, Proyecto>,

    #[account(
        mut, // mut: se modifica el estado
        seeds = [b"tarea", proyecto.key().as_ref(), id_tarea.to_le_bytes().as_ref()],
        bump
    )]
    pub tarea: Account<'info, Tarea>,
}

///////////////////////// EliminarTarea /////////////////////////
/// Instruccion: eliminar_tarea
#[derive(Accounts)]
#[instruction(nombre: String, id_proyecto: u16, id_tarea: u16)]
pub struct EliminarTarea<'info> {
    #[account(mut)] // mut: recibe la renta al cerrar la tarea
    pub owner: Signer<'info>,

    #[account(
        has_one = owner @ Errores::NoOwner, // sin mut: el perfil no cambia
        seeds = [b"perfil", nombre.as_bytes(), owner.key().as_ref()],
        bump
    )]
    pub perfil: Account<'info, Perfil>,

    #[account(
        mut, // mut: se quita la tarea de su vector y baja total_tareas
        seeds = [b"proyecto", perfil.key().as_ref(), id_proyecto.to_le_bytes().as_ref()],
        bump
    )]
    pub proyecto: Account<'info, Proyecto>,

    #[account(
        mut,
        close = owner, // cierra la cuenta y devuelve la renta al owner
        seeds = [b"tarea", proyecto.key().as_ref(), id_tarea.to_le_bytes().as_ref()],
        bump
    )]
    pub tarea: Account<'info, Tarea>,
}

///////////////////////////// ERRORES /////////////////////////////
#[error_code]
pub enum Errores {
    #[msg("Error: solo el owner del perfil puede hacer esto")] // 6000
    NoOwner,
    #[msg("Error: texto vacío o demasiado largo")] // 6001
    TextoInvalido,
    #[msg("Error: se alcanzó el máximo de 10 elementos")] // 6002
    LimiteAlcanzado,
    #[msg("Error: el elemento no está en su padre")] // 6003
    NoExiste,
    #[msg("Error: estado inválido, usa 0, 1 o 2")] // 6004
    EstadoInvalido,
    #[msg("Error: solo se puede eliminar una tarea completada")] // 6005
    TareaNoCompletada,
    #[msg("Error: el proyecto aún tiene tareas")] // 6006
    TieneTareas,
}

