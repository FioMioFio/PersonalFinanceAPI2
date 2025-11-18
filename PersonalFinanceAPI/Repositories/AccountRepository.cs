using Microsoft.EntityFrameworkCore;
using PersonalFinanceAPI.Data;
using PersonalFinanceAPI.Interfaces;
using PersonalFinanceAPI.Models;

namespace PersonalFinanceAPI.Repositories
{
    public class AccountRepository : IAccountRepository
    {
        private readonly ApplicationDbContext _context;

        public AccountRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<Account>> GetAccountsAsync(int userId)
        {
            return await _context.Accounts
                .Where(a => a.UserId == userId)
                .ToListAsync();
        }

        public async Task<Account?> GetAccountByIdAsync(int id, int userId)
        {
            return await _context.Accounts
                .FirstOrDefaultAsync(a => a.AccountId == id && a.UserId == userId);
        }

        public async Task<Account> CreateAccountAsync(Account account)
        {
            _context.Accounts.Add(account);
            await _context.SaveChangesAsync();
            return account;
        }

        public async Task<Account?> UpdateAccountAsync(int id, Account account)
        {
            var existingAccount = await _context.Accounts.FindAsync(id);
            if (existingAccount == null)
                return null;

            existingAccount.Name = account.Name;
            existingAccount.Balance = account.Balance;

            await _context.SaveChangesAsync();
            return existingAccount;
        }

        public async Task<Account?> DeleteAccountAsync(int id, int userId)
        {
            var account = await _context.Accounts
                .FirstOrDefaultAsync(a => a.AccountId == id && a.UserId == userId);

            if (account == null)
                return null;

            _context.Accounts.Remove(account);
            await _context.SaveChangesAsync();
            return account;
        }

        public async Task<bool> AccountExists(int id, int userId)
        {
            return await _context.Accounts
                .AnyAsync(a => a.AccountId == id && a.UserId == userId);
        }
    }
}