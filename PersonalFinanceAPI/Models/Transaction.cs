namespace PersonalFinanceAPI.Models
{
    public class Transaction
    {
        public int TransactionId { get; set; }
        public decimal Amount { get; set; }
        public DateTime Date { get; set; }
        public string? Description { get; set; }

        // Внешние ключи
        public int CategoryId { get; set; }
        public int AccountId { get; set; }
        public int UserId { get; set; }

        // Навигационные свойства
        public Category Category { get; set; } = null!;
        public Account Account { get; set; } = null!;
        public User User { get; set; } = null!;
    }
}