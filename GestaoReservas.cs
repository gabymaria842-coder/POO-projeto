using System;
using System.Collections.Generic;
using System.Linq;
using GestaoEspacosDesportivos;

public class GestaoReservas
{
    private List<Reserva> _reservas = new List<Reserva>();
    private int _proximoId = 1;
    private GestorSistema _gestor;

    public GestaoReservas(GestorSistema gestor = null)
    {
        _gestor = gestor;

        if (_gestor != null)
        {
            _reservas = _gestor.listaReservas;
            if (_reservas.Count > 0)
            {
                _proximoId = _reservas.Max(r => r.Id) + 1;
            }
        }
    }

    private bool ExisteSobreposicao(int espacoId, DateTime data, TimeSpan horaInicio, TimeSpan horaFim, int? ignorarReservaId = null)
    {
        return _reservas.Any(r =>
            r != null &&
            r.Espaco != null &&
            r.Espaco.Id == espacoId &&
            r.Data.Date == data.Date &&
            r.Estado != EstadoReserva.Cancelada &&
            (ignorarReservaId == null || r.Id != ignorarReservaId.Value) &&
            horaInicio < r.HoraFim &&
            horaFim > r.HoraInicio
        );
    }

    public Reserva CriarReserva(DateTime data, TimeSpan horaInicio, TimeSpan horaFim, UtilizadorNormal utilizador, EspacoDesportivo espaco)
    {
        if (horaInicio >= horaFim)
        {
            throw new ArgumentException("A hora de início deve ser anterior à hora de fim.");
        }

        if (utilizador == null || espaco == null)
        {
            throw new ArgumentException("Utilizador e espaço desportivo são obrigatórios.");
        }

        EspacoDesportivo espacoAlvo = _gestor?.listaEspacos.FirstOrDefault(e => e.Id == espaco.Id) ?? espaco;

        if (!espacoAlvo.VerificarDisponibilidade())
        {
            throw new InvalidOperationException($"O espaço '{espacoAlvo.Nome}' não está disponível (Estado: {espacoAlvo.Estado}).");
        }

        if (ExisteSobreposicao(espacoAlvo.Id, data, horaInicio, horaFim))
        {
            throw new InvalidOperationException("Já existe uma reserva para este espaço nesse dia e horário.");
        }

        Reserva novaReserva = new Reserva(_proximoId++, data, horaInicio, horaFim, utilizador, espacoAlvo);
        _reservas.Add(novaReserva);

        if (_gestor != null)
        {
            _gestor.listaReservas = _reservas;
            _gestor.GuardarDados();
        }

        return novaReserva;
    }

    public List<Reserva> ConsultarTodas()
    {
        return _reservas;
    }

    public Reserva? ConsultarPorId(int id)
    {
        return _reservas.FirstOrDefault(r => r.Id == id);
    }

    public bool AlterarReserva(int id, DateTime novaData, TimeSpan novaHoraInicio, TimeSpan novaHoraFim)
    {
        if (novaHoraInicio >= novaHoraFim)
        {
            return false;
        }

        Reserva reserva = ConsultarPorId(id);
        if (reserva == null || reserva.Espaco == null) return false;

        if (reserva.Estado == EstadoReserva.Cancelada || reserva.Estado == EstadoReserva.Concluida)
        {
            return false;
        }

        if (ExisteSobreposicao(reserva.Espaco.Id, novaData, novaHoraInicio, novaHoraFim, ignorarReservaId: id))
        {
            return false;
        }

        reserva.AtualizarHorario(novaData, novaHoraInicio, novaHoraFim);

        if (_gestor != null)
        {
            _gestor.GuardarDados();
        }

        return true;
    }

    public bool AlterarEstadoReserva(int id, EstadoReserva novoEstado)
    {
        Reserva reserva = ConsultarPorId(id);
        if (reserva == null) return false;

        reserva.AtualizarEstado(novoEstado);

        if (_gestor != null)
        {
            _gestor.GuardarDados();
        }

        return true;
    }

    public bool CancelarReserva(int id)
    {
        Reserva reserva = ConsultarPorId(id);
        if (reserva == null) return false;

        reserva.AtualizarEstado(EstadoReserva.Cancelada);

        if (_gestor != null)
        {
            _gestor.GuardarDados();
        }

        return true;
    }
}