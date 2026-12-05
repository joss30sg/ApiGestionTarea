using System.ComponentModel.DataAnnotations;
using TaskService.Domain.Entities;

namespace TaskService.Application.DTOs;

public class TaskCreateDto
{
    [Required(ErrorMessage = "El título es obligatorio")]
    [StringLength(200, MinimumLength = 1, 
        ErrorMessage = "El título debe tener entre 1 y 200 caracteres")]
    public string Title { get; set; } = string.Empty;

    [StringLength(2000, 
        ErrorMessage = "La descripción no puede exceder 2000 caracteres")]
    public string? Description { get; set; }

    [Required(ErrorMessage = "La prioridad es obligatoria")]
    [EnumDataType(typeof(TaskPriority), 
        ErrorMessage = "Prioridad inválida. Use: Low, Medium o High")]
    public TaskPriority Priority { get; set; }

    [EnumDataType(typeof(TaskState), 
        ErrorMessage = "Estado inválido. Use: Pending, InProgress o Completed")]
    public TaskState? State { get; set; } = TaskState.Pending;

    public DateTime? StartDate { get; set; }

    public DateTime? DueDate { get; set; }

    [Range(0, 9999, ErrorMessage = "Las horas trabajadas deben estar entre 0 y 9999")]
    public decimal WorkedHours { get; set; } = 0;
}

public class TaskDto
{
    [Display(Name = "ID de la Tarea")]
    public Guid Id { get; set; }

    [Display(Name = "Título")]
    public string Title { get; set; } = string.Empty;

    [Display(Name = "Descripción")]
    public string Description { get; set; } = string.Empty;

    [Display(Name = "Prioridad")]
    public string Priority { get; set; } = string.Empty;

    [Display(Name = "Estado")]
    public string Status { get; set; } = string.Empty;

    [Display(Name = "Fecha de Creación")]
    public DateTime CreatedAt { get; set; }

    public DateTime? StartDate { get; set; }
    public DateTime? DueDate { get; set; }
    public decimal WorkedHours { get; set; }

    public static TaskDto FromEntity(TaskItem task)
    {
        return new TaskDto
        {
            Id = task.Id,
            Title = task.Title,
            Description = task.Description,
            Priority = task.Priority.ToString(),
            Status = task.State.ToString(),
            CreatedAt = task.CreatedAt,
            StartDate = task.StartDate,
            DueDate = task.DueDate,
            WorkedHours = task.WorkedHours
        };
    }
}