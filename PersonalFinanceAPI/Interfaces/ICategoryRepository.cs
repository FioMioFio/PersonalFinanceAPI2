using PersonalFinanceAPI.Models;

namespace PersonalFinanceAPI.Interfaces
{
    public interface ICategoryRepository
    {
        Task<List<Category>> GetCategoriesAsync(int userId);
        Task<Category?> GetCategoryByIdAsync(int id, int userId);
        Task<Category> CreateCategoryAsync(Category category);
        Task<Category?> UpdateCategoryAsync(int id, Category category);
        Task<Category?> DeleteCategoryAsync(int id, int userId);
        Task<bool> CategoryExists(int id, int userId);
    }
}