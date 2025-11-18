using System.Transactions;

namespace PersonalFinanceAPI.Models
{
    public class Category
    {
        public int CategoryId { get; set; }
        public string Name { get; set; } = string.Empty;
        public TransactionType Type { get; set; } // Income или Expense
        public int UserId { get; set; } // Внешний ключ
        public User User { get; set; } = null!; // Навигационное свойство
        public List<Transaction> Transactions { get; set; } = new List<Transaction>();
    }

    public enum TransactionType
    {
        Income,
        Expense
    }
}