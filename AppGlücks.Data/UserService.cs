using System.Collections.Generic;
using System.Linq;
using AppGlückspot.Core;
using AppGlueckspot.Core;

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

        public List<User> GetAllUsers()
        {
            using var context = new AppDbContext();
            return context.Users.ToList();
        }

        public void AddTicket(int userId)
        {
            using var context = new AppDbContext();
            var user = context.Users.FirstOrDefault(u => u.Id == userId);
            var regeln = new TicketRegeln();
            regeln.AdWatch(user);
            context.SaveChanges();
        }
    }
}