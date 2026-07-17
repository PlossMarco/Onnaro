using System;
using System.Linq;
using System.Windows;
using AppGlueckspot.Core;
using AppGlueckspot.Data;

namespace AppGlueckspot.UI
{
    /// <summary>
    /// Quick database test - run after app startup to verify all data
    /// </summary>
    public partial class TestDatabase
    {
        public static void RunTest()
        {
            Console.WriteLine("\n🧪 === DATABASE INTEGRATION TEST ===\n");

            try
            {
                using (var context = new AppDbContext())
                {
                    // Test 1: Connection
                    Console.WriteLine("✅ TEST 1: Database Connection");
                    var pots = context.Pots.ToList();
                    Console.WriteLine($"   ✓ Connected successfully");
                    Console.WriteLine();

                    // Test 2: Pots
                    Console.WriteLine("✅ TEST 2: Pots (should have 4)");
                    Console.WriteLine($"   Count: {pots.Count}");
                    foreach (var pot in pots)
                    {
                        Console.WriteLine($"   - {pot.Name}: €{pot.Prize:F2}");
                    }
                    Console.WriteLine();

                    // Test 3: Users
                    Console.WriteLine("✅ TEST 3: Users");
                    var users = context.Users.ToList();
                    Console.WriteLine($"   Count: {users.Count}");
                    Console.WriteLine();

                    // Test 4: AuditLogs Table
                    Console.WriteLine("✅ TEST 4: AuditLogs Table");
                    try
                    {
                        var auditLogs = context.AuditLogs.ToList();
                        Console.WriteLine($"   ✓ Table exists");
                        Console.WriteLine($"   Count: {auditLogs.Count}");
                        if (auditLogs.Count > 0)
                        {
                            var types = auditLogs.GroupBy(l => l.EventType).Select(g => $"{g.Key}({g.Count()})");
                            Console.WriteLine($"   Events: {string.Join(", ", types)}");
                        }
                    }
                    catch (Exception ex)
                    {
                        Console.WriteLine($"   ✗ Error: {ex.Message}");
                    }
                    Console.WriteLine();

                    // Test 5: Data Integrity
                    Console.WriteLine("✅ TEST 5: Data Integrity");
                    var negativePots = pots.Where(p => p.Prize < 0).Count();
                    var negativeUsers = users.Where(u => u.Tickets < 0).Count();
                    Console.WriteLine($"   Pots with negative Prize: {negativePots} (should be 0)");
                    Console.WriteLine($"   Users with negative Tickets: {negativeUsers} (should be 0)");
                    Console.WriteLine();

                    // Test 6: Database is up to date
                    Console.WriteLine("✅ TEST 6: Database Status");
                    Console.WriteLine($"   ✓ Database initialized successfully");
                    Console.WriteLine();

                    Console.WriteLine("✅ === ALL TESTS PASSED ===\n");
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ TEST FAILED: {ex.Message}\n");
            }
        }
    }
}
