using TaskService.Domain.Entities;

namespace TaskService.Application.Interfaces;

public interface ITaskRepository
{
    Task<(IEnumerable<TaskItem>, int)> GetPagedAsync(
        TaskState? state,
        TaskPriority? priority,
        int pageNumber,
        int pageSize);

    Task<TaskItem?> GetByIdAsync(Guid id);

    Task<TaskItem> AddAsync(TaskItem task);

    Task UpdateAsync(TaskItem task);

    Task<bool> DeleteAsync(Guid id);
}