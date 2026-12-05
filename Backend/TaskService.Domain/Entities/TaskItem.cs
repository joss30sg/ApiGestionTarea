using System.ComponentModel.DataAnnotations;

namespace TaskService.Domain.Entities;

public enum TaskPriority
{
    [Display(Name = "Baja", Description = "Tareas que pueden esperar")]
    Low,

    [Display(Name = "Media", Description = "Tareas normales")]
    Medium,

    [Display(Name = "Alta", Description = "Tareas urgentes")]
    High
}

public enum TaskState
{
    [Display(Name = "Pendiente", Description = "La tarea aún no ha sido iniciada")]
    Pending,

    [Display(Name = "En Progreso", Description = "La tarea está siendo realizada actualmente")]
    InProgress,

    [Display(Name = "Completado", Description = "La tarea ha sido finalizada")]
    Completed
}

public class TaskItem
{
    public Guid Id { get; private set; }

    public string Title { get; private set; } = string.Empty;

    public string Description { get; private set; } = string.Empty;

    public TaskPriority Priority { get; private set; }

    public TaskState State { get; private set; }

    public DateTime CreatedAt { get; private set; }

    public DateTime? StartDate { get; private set; }

    public DateTime? DueDate { get; private set; }

    public decimal WorkedHours { get; private set; }

    public Guid ConcurrencyStamp { get; private set; } = Guid.NewGuid();

    private TaskItem() { }

    private static void ValidateInput(string input, string fieldName)
    {
        if (string.IsNullOrEmpty(input)) return;
        
        // Whitelist: solo permitir caracteres alfanuméricos, espacios y puntuación segura
        if (!System.Text.RegularExpressions.Regex.IsMatch(input, @"^[\p{L}\p{N}\s\-._,()!?:+/%@#=]+$"))
            throw new ArgumentException($"El campo {fieldName} contiene caracteres no permitidos.");
    }

    public TaskItem(string title, string description, TaskPriority priority, TaskState state = TaskState.Pending, DateTime? createdAt = null, DateTime? startDate = null, DateTime? dueDate = null, decimal workedHours = 0)
    {
        if (string.IsNullOrWhiteSpace(title))
            throw new ArgumentException("El título es obligatorio.");

        if (workedHours < 0)
            throw new ArgumentException("Las horas trabajadas no pueden ser negativas.");

        if (startDate.HasValue && dueDate.HasValue && dueDate < startDate)
            throw new ArgumentException("La fecha de fin no puede ser anterior a la fecha de inicio.");

        ValidateInput(title, "Title");
        ValidateInput(description, "Description");

        Id = Guid.NewGuid();
        Title = title.Trim();
        Description = description ?? string.Empty;
        Priority = priority;
        State = state;
        CreatedAt = createdAt ?? DateTime.UtcNow;
        StartDate = startDate;
        DueDate = dueDate;
        WorkedHours = workedHours;
    }

    public void Update(string title, string description, TaskPriority priority, TaskState state, DateTime? startDate = null, DateTime? dueDate = null, decimal workedHours = 0)
    {
        if (string.IsNullOrWhiteSpace(title))
            throw new ArgumentException("El título es obligatorio.");

        if (workedHours < 0)
            throw new ArgumentException("Las horas trabajadas no pueden ser negativas.");

        if (startDate.HasValue && dueDate.HasValue && dueDate < startDate)
            throw new ArgumentException("La fecha de fin no puede ser anterior a la fecha de inicio.");

        ValidateInput(title, "Title");
        ValidateInput(description, "Description");

        Title = title.Trim();
        Description = description ?? string.Empty;
        Priority = priority;
        State = state;
        StartDate = startDate;
        DueDate = dueDate;
        WorkedHours = workedHours;
        ConcurrencyStamp = Guid.NewGuid();
    }
}