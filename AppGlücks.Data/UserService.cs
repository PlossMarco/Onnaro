using AppGlückspot.Core;
using AppGlueckspot.Core;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.ComponentModel;
using System.ComponentModel.Design;
using System.Linq;
using System.Xml.Linq;

namespace AppGlueckspot.Data         
{
    public class UserService          
    {
        public User AddUser(string name, decimal tickets)
        {
            using var context = new AppDbContext();
            var user = new User { Name = name, Tickets = tickets };
            context.Users.Add(user);
            context.SaveChanges();
            return user;
        }

        public bool Register(string name, string email, string password)
        {
            using var context = new AppDbContext();

            var user = context.Users.FirstOrDefault(u => u.Name == name || u.Email == email);
            if (user != null)
                return false;

            var validator = new PasswortRegeln();
            string? validationError = validator.PasswordValidation(password);
            if (validationError != null)
                return false;

            string hash = BCrypt.Net.BCrypt.HashPassword(password);
            var newUser = new User { Name = name, Email = email, Password = hash };
            context.Users.Add(newUser);
            context.SaveChanges();
            return true;
        }

        public User Login(string name, string password)
        {
            using var context = new AppDbContext();
            var user = context.Users.FirstOrDefault(u => u.Name == name);
            if (user == null)
                return null;

            bool korrekt = BCrypt.Net.BCrypt.Verify(password, user.Password);

            if (korrekt)
                return user;

            return null;
        }

        public User LoginByNameOrEmail(string nameOrEmail, string password)
        {
            using var context = new AppDbContext();
            var user = context.Users.FirstOrDefault(u => u.Name == nameOrEmail || u.Email == nameOrEmail);
            if (user == null)
                return null;

            bool korrekt = BCrypt.Net.BCrypt.Verify(password, user.Password);

            if (korrekt)
                return user;

            return null;
        }

        public List<User> GetAllUsers()
        {
            using var context = new AppDbContext();
            return context.Users.ToList();
        }

        public bool AddTicket(int userId)
        {
            using var context = new AppDbContext();
            var user = context.Users.FirstOrDefault(u => u.Id == userId);
            if (user == null)
                return false;

            var regeln = new TicketRegeln();
            regeln.AdWatch(user);
            context.SaveChanges();
            return true;
        }
        public bool ChangePassword(int userId, string password)
        {
            using var context = new AppDbContext();
            var user = context.Users.FirstOrDefault(u => u.Id == userId);
            if (user == null)
                return false;

            string hash = BCrypt.Net.BCrypt.HashPassword(password);
            user.Password = hash;
            context.SaveChanges();
            return true;
        }

        public string? GenerateResetCode(string email)
        {
            using var context = new AppDbContext();
            var user = context.Users.FirstOrDefault(u => u.Email == email);
            if (user == null)
                return null;

            // Generate cryptographically secure reset code (32 chars)
            byte[] tokenData = new byte[24];
            using (var rng = System.Security.Cryptography.RandomNumberGenerator.Create())
            {
                rng.GetBytes(tokenData);
            }
            string code = Convert.ToBase64String(tokenData).Replace("+", "").Replace("/", "").Replace("=", "").Substring(0, 32);

            // Hash the code like a password for security
            string hashedCode = BCrypt.Net.BCrypt.HashPassword(code);
            user.ResetCode = hashedCode;
            user.ResetCodeExpiry = DateTime.Now.AddHours(1);
            context.SaveChanges();
            return code; // Return plain code to send to user
        }

        public bool ValidateResetCode(string email, string code)
        {
            using var context = new AppDbContext();
            var user = context.Users.FirstOrDefault(u => u.Email == email);
            if (user == null)
                return false;

            if (string.IsNullOrEmpty(user.ResetCode))
                return false;

            // Verify code against hash
            if (!BCrypt.Net.BCrypt.Verify(code, user.ResetCode))
                return false;

            if (user.ResetCodeExpiry == null || user.ResetCodeExpiry < DateTime.Now)
                return false;

            return true;
        }

        public bool ResetPassword(string email, string code, string newPassword)
        {
            if (!ValidateResetCode(email, code))
                return false;

            using var context = new AppDbContext();
            var user = context.Users.FirstOrDefault(u => u.Email == email);
            if (user == null)
                return false;

            string hash = BCrypt.Net.BCrypt.HashPassword(newPassword);
            user.Password = hash;
            user.ResetCode = null;
            user.ResetCodeExpiry = null;
            context.SaveChanges();
            return true;
        }
    }
}