using System;
using GestaoEspacosDesportivos;

class Program
{
    static void Main(string[] args)
    {
        GestorSistema gestor = new GestorSistema();
        GestaoReservas gestaoReservas = new GestaoReservas(gestor);

        Console.WriteLine("=== 1. REGISTO DE UTILIZADORES (2 NORMAIS + 1 ADMIN) ===");
        UtilizadorNormal u1 = new UtilizadorNormal("1", "João Silva", "joao@email.pt", "1234");
        UtilizadorNormal u2 = new UtilizadorNormal("2", "Ana Costa", "ana@email.pt", "1234");
        Administrador admin = new Administrador("3", "Maria Admin", "admin@email.pt", "admin123");

        gestor.RegistarUtilizador(u1);
        gestor.RegistarUtilizador(u2);
        gestor.RegistarUtilizador(admin);

        Console.WriteLine("\n--- Login Utilizador Normal ---");
        gestor.FazerLogin("joao@email.pt", "1234");
        Console.WriteLine("Sessão atual é ADMIN? " + gestor.UtilizadorAtualAdmin());

        Console.WriteLine("\n=== 2. ESPAÇOS E EQUIPAMENTOS ===");
        EspacoDesportivo campo1 = new EspacoDesportivo(1, "Campo Principal", "Campo de futebol", "Zona Norte", 22);
        campo1.AdicionarEquipamento(101, "Bolas de Futebol", 10, "Bom");

        EspacoDesportivo court2 = new EspacoDesportivo(2, "Court Ténis 1", "Court de ténis", "Zona Sul", 4);
        court2.AdicionarEquipamento(201, "Redes", 2, "Novo");

        gestor.AdicionarEspaco(campo1);
        gestor.AdicionarEspaco(court2);

        Console.WriteLine("\n=== 3. DUAS RESERVAS AO MESMO TEMPO NO MESMO ESPAÇO ===");
        DateTime dataTeste = DateTime.Today.AddDays(1);
        TimeSpan inicio = new TimeSpan(14, 0, 0);
        TimeSpan fim = new TimeSpan(16, 0, 0);

        Reserva? r1 = null;
        Reserva? r2 = null;

        try
        {
            r1 = gestaoReservas.CriarReserva(dataTeste, inicio, fim, u1, campo1);
            Console.WriteLine("Reserva 1 criada: " + r1);
        }
        catch (Exception ex)
        {
            Console.WriteLine("Erro ao criar Reserva 1: " + ex.Message);
        }

        try
        {
            r2 = gestaoReservas.CriarReserva(dataTeste, inicio, fim, u2, campo1);
            Console.WriteLine("Reserva 2 criada (mesmo espaço/hora): " + r2);
        }
        catch (Exception ex)
        {
            Console.WriteLine("Erro ao criar Reserva 2 (mesmo espaço/hora): " + ex.Message);
        }

        Console.WriteLine("\n--- Todas as Reservas Após Tentativa Dupla ---");
        foreach (Reserva r in gestaoReservas.ConsultarTodas())
        {
            Console.WriteLine(r);
        }

        Console.WriteLine("\n=== 4. AÇÕES DO ADMINISTRADOR ===");
        gestor.TerminarSessao();
        gestor.FazerLogin("admin@email.pt", "admin123");
        Console.WriteLine("Sessão atual é ADMIN? " + gestor.UtilizadorAtualAdmin());

        if (r1 != null)
        {
            admin.AprovarReserva(gestor, gestaoReservas, r1.Id);
            Console.WriteLine($"Reserva #{r1.Id} após Admin aprovar: " + gestaoReservas.ConsultarPorId(r1.Id)?.Estado);
        }

        if (r2 != null)
        {
            admin.RejeitarReserva(gestor, gestaoReservas, r2.Id);
            Console.WriteLine($"Reserva #{r2.Id} após Admin rejeitar: " + gestaoReservas.ConsultarPorId(r2.Id)?.Estado);
        }

        Console.WriteLine("\n=== 5. TESTAR REMOVER UTILIZADOR E ESPAÇO ===");
        bool removeuU2 = gestor.RemoverUtilizador("2");
        Console.WriteLine("Removeu utilizador ID '2' (Ana)? " + removeuU2);

        bool removeuEspaco2 = gestor.RemoverEspaco(2);
        Console.WriteLine("Removeu espaço ID 2 (Court Ténis 1)? " + removeuEspaco2);

        Console.WriteLine("\n--- Utilizadores Restantes ---");
        foreach (Utilizador u in gestor.listaUtilizadores)
        {
            Console.WriteLine($"[{u.Id}] {u.Nome} ({u.Email}) - Perfil: {u.Perfil}");
        }

        Console.WriteLine("\n--- Espaços Restantes ---");
        foreach (EspacoDesportivo e in gestor.listaEspacos)
        {
            Console.WriteLine(e);
        }

        Console.WriteLine("\n--- Reservas Restantes (verificando se r2 ainda referencia u2) ---");
        foreach (Reserva r in gestaoReservas.ConsultarTodas())
        {
            Console.WriteLine(r);
        }

        Console.WriteLine("\nCarrega numa tecla para sair...");
        Console.ReadKey();
    }
}