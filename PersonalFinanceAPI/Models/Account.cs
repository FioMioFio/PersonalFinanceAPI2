using System.Transactions;

namespace PersonalFinanceAPI.Models
{
    public class Account
    {
        public int AccountId { get; set; }
        public string Name { get; set; } = string.Empty;
        public decimal Balance { get; set; }
        public int UserId { get; set; }
        public User User { get; set; } = null!;
        public List<Transaction> Transactions { get; set; } = new List<Transaction>();
    }
}