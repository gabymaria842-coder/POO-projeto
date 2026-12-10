using System;
using GestaoEspacosDesportivos;

public class Administrador : Utilizador
{
    public Administrador(string id, string nome, string email, string password)
        : base(id, nome, email, password, "ADMIN")
    {
    }

    public void AprovarReserva()
    {
        Console.WriteLine("Utilize AprovarReserva(gestor, gestaoReservas, reservaId) para aprovar uma reserva.");
    }

    public bool AprovarReserva(GestorSistema gestor, GestaoReservas gestaoReservas, int reservaId)
    {
        if (!ValidarPermissaoAdmin(gestor, gestaoReservas))
            return false;

        bool alterada = gestaoReservas.AlterarEstadoReserva(reservaId, EstadoReserva.Confirmada);
        if (!alterada)
        {
            Console.WriteLine($"Reserva #{reservaId} não encontrada.");
            return false;
        }

        Console.WriteLine($"Reserva #{reservaId} aprovada (Confirmada).");
        return true;
    }

    public bool RejeitarReserva(GestorSistema gestor, GestaoReservas gestaoReservas, int reservaId)
    {
        if (!ValidarPermissaoAdmin(gestor, gestaoReservas))
            return false;

        bool alterada = gestaoReservas.AlterarEstadoReserva(reservaId, EstadoReserva.Cancelada);
        if (!alterada)
        {
            Console.WriteLine($"Reserva #{reservaId} não encontrada.");
            return false;
        }

        Console.WriteLine($"Reserva #{reservaId} rejeitada (Cancelada).");
        return true;
    }

    private bool ValidarPermissaoAdmin(GestorSistema gestor, GestaoReservas gestaoReservas)
    {
        if (gestor == null || gestaoReservas == null)
        {
            Console.WriteLine("Erro: Gestor ou gestão de reservas não inicializados.");
            return false;
        }

        if (!gestor.UtilizadorAtualAdmin())
        {
            Console.WriteLine("Erro: Apenas um administrador autenticado pode gerir reservas.");
            return false;
        }

        return true;
    }
}