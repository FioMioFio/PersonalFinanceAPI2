using PersonalFinanceAPI.Models;

namespace PersonalFinanceAPI.Interfaces
{
    public interface ITransactionRepository
    {
        Task<List<Transaction>> GetTransactionsAsync(int userId);
        Task<Transaction?> GetTransactionByIdAsync(int id, int userId);
        Task<Transaction> CreateTransactionAsync(Transaction transaction);
        Task<Transaction?> UpdateTransactionAsync(int id, Transaction transaction);
        Task<Transaction?> DeleteTransactionAsync(int id, int userId);
        Task<bool> TransactionExists(int id, int userId);
    }
}