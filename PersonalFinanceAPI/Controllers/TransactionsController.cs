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
    public class TransactionsController : ControllerBase
    {
        private readonly ITransactionRepository _transactionRepository;
        private readonly ICategoryRepository _categoryRepository;
        private readonly IAccountRepository _accountRepository;
        private readonly IMapper _mapper;

        public TransactionsController(
            ITransactionRepository transactionRepository,
            ICategoryRepository categoryRepository,
            IAccountRepository accountRepository,
            IMapper mapper)
        {
            _transactionRepository = transactionRepository;
            _categoryRepository = categoryRepository;
            _accountRepository = accountRepository;
            _mapper = mapper;
        }

        // GET: api/Transactions
        [HttpGet]
        public async Task<ActionResult<IEnumerable<TransactionDto>>> GetTransactions()
        {
            var userId = GetCurrentUserId();
            var transactions = await _transactionRepository.GetTransactionsAsync(userId);
            var transactionsDto = _mapper.Map<List<TransactionDto>>(transactions);
            return Ok(transactionsDto);
        }

        // GET: api/Transactions/5
        [HttpGet("{id}")]
        public async Task<ActionResult<TransactionDto>> GetTransaction(int id)
        {
            var userId = GetCurrentUserId();
            var transaction = await _transactionRepository.GetTransactionByIdAsync(id, userId);
            if (transaction == null)
            {
                return NotFound();
            }

            var transactionDto = _mapper.Map<TransactionDto>(transaction);
            return transactionDto;
        }

        // POST: api/Transactions
        [HttpPost]
        public async Task<ActionResult<TransactionDto>> PostTransaction(CreateTransactionDto createTransactionDto)
        {
            var userId = GetCurrentUserId();

            // Проверяем что категория и счет принадлежат пользователю
            if (!await _categoryRepository.CategoryExists(createTransactionDto.CategoryId, userId))
                return BadRequest("Category not found");

            if (!await _accountRepository.AccountExists(createTransactionDto.AccountId, userId))
                return BadRequest("Account not found");

            var transaction = _mapper.Map<Transaction>(createTransactionDto);
            transaction.UserId = userId;

            var createdTransaction = await _transactionRepository.CreateTransactionAsync(transaction);
            var transactionDto = _mapper.Map<TransactionDto>(createdTransaction);

            return CreatedAtAction(nameof(GetTransaction), new { id = transactionDto.TransactionId }, transactionDto);
        }

        // PUT: api/Transactions/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutTransaction(int id, UpdateTransactionDto updateTransactionDto)
        {
            var userId = GetCurrentUserId();

            if (!await _transactionRepository.TransactionExists(id, userId))
            {
                return NotFound();
            }

            // Проверяем что категория и счет принадлежат пользователю
            if (!await _categoryRepository.CategoryExists(updateTransactionDto.CategoryId, userId))
                return BadRequest("Category not found");

            if (!await _accountRepository.AccountExists(updateTransactionDto.AccountId, userId))
                return BadRequest("Account not found");

            var transaction = _mapper.Map<Transaction>(updateTransactionDto);
            transaction.TransactionId = id;
            transaction.UserId = userId;

            var updatedTransaction = await _transactionRepository.UpdateTransactionAsync(id, transaction);
            if (updatedTransaction == null)
            {
                return NotFound();
            }

            return NoContent();
        }

        // DELETE: api/Transactions/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTransaction(int id)
        {
            var userId = GetCurrentUserId();
            var transaction = await _transactionRepository.DeleteTransactionAsync(id, userId);
            if (transaction == null)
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