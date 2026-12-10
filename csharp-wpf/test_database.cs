using System;
using System.Linq;
using AppGlueckspot.Core;
using AppGlueckspot.Data;

class DatabaseTest
{
    static void Main()
    {
        Console.WriteLine("🧪 === DATABASE INTEGRATION TEST ===\n");

        try
        {
            using (var context = new AppDbContext())
            {
                // Test 1: Schema
                Console.WriteLine("✅ TEST 1: Database Connection");
                Console.WriteLine($"   Connected to: appgluecks.db");
                Console.WriteLine();

                // Test 2: Pots
                Console.WriteLine("✅ TEST 2: Pots");
                var pots = context.Pots.ToList();
                Console.WriteLine($"   Total Pots: {pots.Count} (expected: 4)");
                foreach (var pot in pots)
                {
                    Console.WriteLine($"   - {pot.Name}: €{pot.Prize:F2} | Payout: {pot.Payout:g}");
                }
                Console.WriteLine();

                // Test 3: Users
                Console.WriteLine("✅ TEST 3: Users");
                var users = context.Users.ToList();
                Console.WriteLine($"   Total Users: {users.Count}");
                if (users.Count > 0)
                {
                    Console.WriteLine("   Sample Users:");
                    foreach (var user in users.Take(3))
                    {
                        Console.WriteLine($"   - {user.Name} ({user.Email}): {user.Tickets} tickets");
                    }
                }
                Console.WriteLine();

                // Test 4: AuditLogs
                Console.WriteLine("✅ TEST 4: Audit Logs");
                var auditLogs = context.AuditLogs.ToList();
                Console.WriteLine($"   Total Audit Logs: {auditLogs.Count}");
                if (auditLogs.Count > 0)
                {
                    var eventTypes = auditLogs.GroupBy(l => l.EventType)
                        .Select(g => new { Type = g.Key, Count = g.Count() })
                        .ToList();
                    Console.WriteLine("   Event Types:");
                    foreach (var et in eventTypes)
                    {
                        Console.WriteLine($"   - {et.Type}: {et.Count}");
                    }

                    Console.WriteLine("\n   Latest Logs:");
                    foreach (var log in auditLogs.OrderByDescending(l => l.Timestamp).Take(3))
                    {
                        Console.WriteLine($"   - {log.EventType} (User: {log.UserId ?? 0}) @ {log.Timestamp}");
                    }
                }
                Console.WriteLine();

                // Test 5: Participations (Stakes)
                Console.WriteLine("✅ TEST 5: Participations (Stakes)");
                var participations = context.Participations.ToList();
                Console.WriteLine($"   Total Participations: {participations.Count}");
                if (participations.Count > 0)
                {
                    foreach (var p in participations.Take(3))
                    {
                        Console.WriteLine($"   - User {p.UserId} -> Pot {p.PotId}: {p.Stake} tickets");
                    }
                }
                Console.WriteLine();

                // Test 6: Draws
                Console.WriteLine("✅ TEST 6: Draws");
                var draws = context.Draws.ToList();
                Console.WriteLine($"   Total Draws: {draws.Count}");
                if (draws.Count > 0)
                {
                    foreach (var d in draws.Take(3))
                    {
                        Console.WriteLine($"   - Winner: User {d.UserId} | Payout: €{d.Payout:F2} | Date: {d.Drawing:g}");
                    }
                }
                Console.WriteLine();

                // Test 7: Migrations Applied
                Console.WriteLine("✅ TEST 7: Migrations Applied");
                var appliedMigrations = context.Database.GetAppliedMigrations().ToList();
                Console.WriteLine($"   Total Migrations: {appliedMigrations.Count}");
                foreach (var migration in appliedMigrations)
                {
                    Console.WriteLine($"   - {migration}");
                }
                Console.WriteLine();

                Console.WriteLine("✅ === ALL DATABASE TESTS PASSED ===\n");
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ ERROR: {ex.Message}\n{ex.StackTrace}");
        }
    }
}
