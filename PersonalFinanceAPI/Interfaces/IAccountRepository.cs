using PersonalFinanceAPI.Models;

namespace PersonalFinanceAPI.Interfaces
{
    public interface IAccountRepository
    {
        Task<List<Account>> GetAccountsAsync(int userId);
        Task<Account?> GetAccountByIdAsync(int id, int userId);
        Task<Account> CreateAccountAsync(Account account);
        Task<Account?> UpdateAccountAsync(int id, Account account);
        Task<Account?> DeleteAccountAsync(int id, int userId);
        Task<bool> AccountExists(int id, int userId);
    }
}