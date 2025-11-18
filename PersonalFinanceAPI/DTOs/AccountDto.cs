namespace PersonalFinanceAPI.DTOs
{
    public class AccountDto
    {
        public int AccountId { get; set; }
        public string Name { get; set; } = string.Empty;
        public decimal Balance { get; set; }
    }

    public class CreateAccountDto
    {
        public string Name { get; set; } = string.Empty;
        public decimal Balance { get; set; }
    }

    public class UpdateAccountDto
    {
        public string Name { get; set; } = string.Empty;
        public decimal Balance { get; set; } 
    }
}