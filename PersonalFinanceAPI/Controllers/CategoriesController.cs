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
    public class CategoriesController : ControllerBase
    {
        private readonly ICategoryRepository _categoryRepository;
        private readonly IMapper _mapper;

        public CategoriesController(ICategoryRepository categoryRepository, IMapper mapper)
        {
            _categoryRepository = categoryRepository;
            _mapper = mapper;
        }

        // GET: api/Categories
        [HttpGet]
        public async Task<ActionResult<IEnumerable<CategoryDto>>> GetCategories()
        {
            var userId = GetCurrentUserId();
            var categories = await _categoryRepository.GetCategoriesAsync(userId);
            var categoriesDto = _mapper.Map<List<CategoryDto>>(categories);
            return Ok(categoriesDto);
        }

        // GET: api/Categories/5
        [HttpGet("{id}")]
        public async Task<ActionResult<CategoryDto>> GetCategory(int id)
        {
            var userId = GetCurrentUserId();
            var category = await _categoryRepository.GetCategoryByIdAsync(id, userId);
            if (category == null)
            {
                return NotFound();
            }

            var categoryDto = _mapper.Map<CategoryDto>(category);
            return categoryDto;
        }

        // POST: api/Categories
        [HttpPost]
        public async Task<ActionResult<CategoryDto>> PostCategory(CreateCategoryDto createCategoryDto)
        {
            var userId = GetCurrentUserId();

            if (!Enum.TryParse<TransactionType>(createCategoryDto.Type, out var transactionType))
            {
                return BadRequest("Invalid category type. Use 'Income' or 'Expense'.");
            }

            var category = _mapper.Map<Category>(createCategoryDto);
            category.Type = transactionType;
            category.UserId = userId;

            var createdCategory = await _categoryRepository.CreateCategoryAsync(category);
            var categoryDto = _mapper.Map<CategoryDto>(createdCategory);

            return CreatedAtAction(nameof(GetCategory), new { id = categoryDto.CategoryId }, categoryDto);
        }

        // PUT: api/Categories/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutCategory(int id, UpdateCategoryDto updateCategoryDto)
        {
            var userId = GetCurrentUserId();

            if (!await _categoryRepository.CategoryExists(id, userId))
            {
                return NotFound();
            }

            if (!Enum.TryParse<TransactionType>(updateCategoryDto.Type, out var transactionType))
            {
                return BadRequest("Invalid category type. Use 'Income' or 'Expense'.");
            }

            var category = _mapper.Map<Category>(updateCategoryDto);
            category.CategoryId = id;
            category.Type = transactionType;
            category.UserId = userId;

            var updatedCategory = await _categoryRepository.UpdateCategoryAsync(id, category);
            if (updatedCategory == null)
            {
                return NotFound();
            }

            return NoContent();
        }

        // DELETE: api/Categories/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCategory(int id)
        {
            var userId = GetCurrentUserId();
            var category = await _categoryRepository.DeleteCategoryAsync(id, userId);
            if (category == null)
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