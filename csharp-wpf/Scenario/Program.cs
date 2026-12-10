using System;
using System.Linq;
using AppGlueckspot.Core;
using AppGlueckspot.Data;
using Microsoft.EntityFrameworkCore;

Console.WriteLine("\n🎯 === VIDEO STACKING & LOGIN BONUS TEST ===\n");

try
{
    using (var context = new AppDbContext())
    {
        // Apply all migrations first
        context.Database.Migrate();

        // Clean
        context.Draws.RemoveRange(context.Draws);
        context.Participations.RemoveRange(context.Participations);
        context.AuditLogs.RemoveRange(context.AuditLogs);
        context.Users.RemoveRange(context.Users);
        context.SaveChanges();

        var userService = new UserService();

        Console.WriteLine("═══════════════════════════════════════");
        Console.WriteLine("PHASE 1: VIDEO STACKING");
        Console.WriteLine("═══════════════════════════════════════\n");

        // Register user
        userService.Register("stacktester", "stack@test.de", "TestPass123!");
        var user = userService.LoginByNameOrEmail("stacktester", "TestPass123!");

        Console.WriteLine($"Initial tickets: {user?.Tickets}");
        Console.WriteLine("\nWatching 5 videos today:");

        var expectedTickets = new[] { 1M, 2M, 4M, 8M, 16M };

        for (int i = 0; i < 5; i++)
        {
            userService.AddTicket(user.Id);

            // Reload to see updated
            using var ctx = new AppDbContext();
            var reloaded = ctx.Users.FirstOrDefault(u => u.Id == user.Id);

            Console.WriteLine($"   Video {i+1}: +{expectedTickets[i]} tickets = Total: {reloaded?.Tickets} tickets");
            Console.WriteLine($"           VideoStreakCount: {reloaded?.VideoStreakCount}");
        }

        Console.WriteLine("\nExpected total: 1 + 2 + 4 + 8 + 16 = 31 tickets");
        using (var ctx = new AppDbContext())
        {
            var final = ctx.Users.FirstOrDefault(u => u.Id == user.Id);
            Console.WriteLine($"Actual total: {final?.Tickets} tickets");
            Console.WriteLine($"✓ Video Stacking: {(final?.Tickets == 31M ? "PASSED ✅" : "FAILED ❌")}");
        }

        Console.WriteLine("\n═══════════════════════════════════════");
        Console.WriteLine("PHASE 2: LOGIN BONUS (DAILY)");
        Console.WriteLine("═══════════════════════════════════════\n");

        // Register new user for login bonus test
        userService.Register("logintest", "login@test.de", "TestPass123!");
        var loginUser = userService.LoginByNameOrEmail("logintest", "TestPass123!");

        Console.WriteLine($"After first login:");
        using (var ctx = new AppDbContext())
        {
            var u = ctx.Users.FirstOrDefault(x => x.Id == loginUser.Id);
            Console.WriteLine($"   Tickets: {u?.Tickets} (should be 1.0 from login bonus)");
            Console.WriteLine($"   ConsecutiveLoginDays: {u?.ConsecutiveLoginDays}/7");
            Console.WriteLine($"   LastLoginDate: {u?.LastLoginDate:d}");
        }

        Console.WriteLine("\n═══════════════════════════════════════");
        Console.WriteLine("PHASE 3: 7-DAY STREAK BONUS (SIMULATION)");
        Console.WriteLine("═══════════════════════════════════════\n");

        // Simulate 7 days by directly updating the database
        using (var ctx = new AppDbContext())
        {
            var u = ctx.Users.FirstOrDefault(x => x.Id == loginUser.Id);
            if (u != null)
            {
                // Set streak to 6 and last login to yesterday (so tomorrow will be day 7)
                u.ConsecutiveLoginDays = 6;
                u.LastLoginDate = DateTime.Today.AddDays(-1);
                u.Tickets = 0M; // Reset to see the 7-day bonus
                ctx.SaveChanges();
            }
        }

        Console.WriteLine("Simulated: User has 6-day streak, logging in on day 7...");
        loginUser = userService.LoginByNameOrEmail("logintest", "TestPass123!");

        using (var ctx = new AppDbContext())
        {
            var u = ctx.Users.FirstOrDefault(x => x.Id == loginUser.Id);
            Console.WriteLine($"\nAfter 7th day login:");
            Console.WriteLine($"   Tickets: {u?.Tickets} (should be 2.0 from 7-day bonus)");
            Console.WriteLine($"   ConsecutiveLoginDays: {u?.ConsecutiveLoginDays} (should reset to 1)");
            Console.WriteLine($"   ✓ 7-Day Bonus: {(u?.Tickets == 2M && u?.ConsecutiveLoginDays == 1 ? "PASSED ✅" : "FAILED ❌")}");
        }

        Console.WriteLine("\n═══════════════════════════════════════");
        Console.WriteLine("PHASE 4: AUDIT LOG VERIFICATION");
        Console.WriteLine("═══════════════════════════════════════\n");

        var auditService = new AuditService();
        var logs = auditService.GetLastEvents(100);

        var loginBonusLogs = logs.Where(l => l.EventType == "LOGIN_BONUS").ToList();
        Console.WriteLine($"Login Bonus Events: {loginBonusLogs.Count}");
        foreach (var log in loginBonusLogs.Take(3))
        {
            Console.WriteLine($"   - {log.Details} @ {log.Timestamp:g}");
        }

        Console.WriteLine("\n✅ === STACKING & BONUS TEST COMPLETE ===\n");
    }
}
catch (Exception ex)
{
    Console.WriteLine($"\n❌ ERROR: {ex.Message}\n{ex.StackTrace}\n");
}
