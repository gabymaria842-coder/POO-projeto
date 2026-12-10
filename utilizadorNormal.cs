using System;
using System.Collections.Generic;
using System.Linq;

public class UtilizadorNormal : Utilizador
{
    public UtilizadorNormal(string id, string nome, string email, string password)
        : base(id, nome, email, password, "NORMAL")
    {
    }

    public void CriarReserva()
    {
        Console.WriteLine("Utilize CriarReserva(gestaoReservas, espaco, data, horaInicio, horaFim) para criar uma reserva.");
    }

    public Reserva CriarReserva(GestaoReservas gestaoReservas, EspacoDesportivo espaco, DateTime data, TimeSpan horaInicio, TimeSpan horaFim)
    {
        if (gestaoReservas == null)
        {
            throw new ArgumentNullException(nameof(gestaoReservas), "A gestão de reservas é obrigatória.");
        }

        return gestaoReservas.CriarReserva(data, horaInicio, horaFim, this, espaco);
    }

    public List<Reserva> ConsultarMinhasReservas(GestaoReservas gestaoReservas)
    {
        if (gestaoReservas == null)
            return new List<Reserva>();

        return gestaoReservas.ConsultarTodas()
            .Where(r => r.Utilizador != null && r.Utilizador.Id == Id)
            .ToList();
    }
}