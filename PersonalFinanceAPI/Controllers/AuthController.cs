using Microsoft.AspNetCore.Mvc;
using PersonalFinanceAPI.DTOs;
using PersonalFinanceAPI.Interfaces;
using PersonalFinanceAPI.Services;

namespace PersonalFinanceAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IUserRepository _userRepository;
        private readonly TokenService _tokenService;

        public AuthController(IUserRepository userRepository, TokenService tokenService)
        {
            _userRepository = userRepository;
            _tokenService = tokenService;
        }

        [HttpPost("register")]
        public async Task<ActionResult<UserDto>> Register(UserRegisterDto registerDto)
        {
            if (await _userRepository.UserExists(registerDto.Username))
                return BadRequest("Username already exists");

            var user = new Models.User
            {
                Username = registerDto.Username,
                Email = registerDto.Email
            };

            var createdUser = await _userRepository.Register(user, registerDto.Password);

            var userDto = new UserDto
            {
                Username = createdUser.Username,
                Email = createdUser.Email,
                Token = _tokenService.CreateToken(createdUser)
            };

            return Ok(userDto);
        }

        [HttpPost("login")]
        public async Task<ActionResult<UserDto>> Login(UserLoginDto loginDto)
        {
            var user = await _userRepository.Login(loginDto.Username, loginDto.Password);

            if (user == null)
                return Unauthorized("Invalid username or password");

            var userDto = new UserDto
            {
                Username = user.Username,
                Email = user.Email,
                Token = _tokenService.CreateToken(user)
            };

            return Ok(userDto);
        }
    }
}