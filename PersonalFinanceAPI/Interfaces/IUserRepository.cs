using PersonalFinanceAPI.Models;

namespace PersonalFinanceAPI.Interfaces
{
    public interface IUserRepository
    {
        Task<User> Register(User user, string password);
        Task<User?> Login(string username, string password);
        Task<bool> UserExists(string username);
        Task<User?> GetUserById(int id);
    }
}