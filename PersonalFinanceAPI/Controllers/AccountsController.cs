using AutoMapper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PersonalFinanceAPI.DTOs;
using PersonalFinanceAPI.Interfaces;
using PersonalFinanceAPI.Models;
using System.Security.Claims;

namespace PersonalFinanceAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class AccountsController : ControllerBase
    {
        private readonly IAccountRepository _accountRepository;
        private readonly IMapper _mapper;

        public AccountsController(IAccountRepository accountRepository, IMapper mapper)
        {
            _accountRepository = accountRepository;
            _mapper = mapper;
        }

        // GET: api/Accounts
        [HttpGet]
        public async Task<ActionResult<IEnumerable<AccountDto>>> GetAccounts()
        {
            var userId = GetCurrentUserId();
            var accounts = await _accountRepository.GetAccountsAsync(userId);
            var accountsDto = _mapper.Map<List<AccountDto>>(accounts);
            return Ok(accountsDto);
        }

        // GET: api/Accounts/5
        [HttpGet("{id}")]
        public async Task<ActionResult<AccountDto>> GetAccount(int id)
        {
            var userId = GetCurrentUserId();
            var account = await _accountRepository.GetAccountByIdAsync(id, userId);
            if (account == null)
            {
                return NotFound();
            }

            var accountDto = _mapper.Map<AccountDto>(account);
            return accountDto;
        }

        // POST: api/Accounts
        [HttpPost]
        public async Task<ActionResult<AccountDto>> PostAccount(CreateAccountDto createAccountDto)
        {
            var userId = GetCurrentUserId();

            var account = _mapper.Map<Account>(createAccountDto);
            account.UserId = userId;

            var createdAccount = await _accountRepository.CreateAccountAsync(account);
            var accountDto = _mapper.Map<AccountDto>(createdAccount);

            return CreatedAtAction(nameof(GetAccount), new { id = accountDto.AccountId }, accountDto);
        }

        // PUT: api/Accounts/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutAccount(int id, UpdateAccountDto updateAccountDto)
        {
            var userId = GetCurrentUserId();

            if (!await _accountRepository.AccountExists(id, userId))
            {
                return NotFound();
            }

            var account = _mapper.Map<Account>(updateAccountDto);
            account.AccountId = id;
            account.UserId = userId;

            var updatedAccount = await _accountRepository.UpdateAccountAsync(id, account);
            if (updatedAccount == null)
            {
                return NotFound();
            }

            return NoContent();
        }

        // DELETE: api/Accounts/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAccount(int id)
        {
            var userId = GetCurrentUserId();
            var account = await _accountRepository.DeleteAccountAsync(id, userId);
            if (account == null)
            {
                return NotFound();
            }

            return NoContent();
        }

        private int GetCurrentUserId()
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.Parse(userId!);
        }
    }
}