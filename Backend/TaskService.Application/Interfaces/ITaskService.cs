using TaskService.Application.Common;
using TaskService.Application.DTOs;
using TaskService.Domain.Entities;

namespace TaskService.Application.Interfaces;

public interface ITaskService
{
    Task<PagedResult<TaskDto>> GetTasksAsync(
        TaskState? state,
        TaskPriority? priority,
        int pageNumber,
        int pageSize);

    Task<TaskDto?> GetByIdAsync(Guid id);

    Task<TaskDto> CreateAsync(TaskCreateDto dto);

    Task<TaskDto?> UpdateAsync(Guid id, TaskCreateDto dto);

    Task<bool> DeleteAsync(Guid id);
}
