const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Usuario } = require('../models');
require('dotenv').config();

exports.cadastrar = async (req, res) => {
  try {
    const { nome, email, senha, tipoUsuario } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({ erro: 'Nome, email e senha são obrigatórios' });
    }

    if (senha.length < 6) {
      return res.status(400).json({ erro: 'A senha deve ter pelo menos 6 caracteres' });
    }

    const existe = await Usuario.findOne({ where: { email } });
    if (existe) {
      return res.status(400).json({ erro: 'Email já cadastrado' });
    }

    const senhaCriptografada = await bcrypt.hash(senha, 10);
    const usuario = await Usuario.create({
      nome,
      email,
      senha: senhaCriptografada,
      tipoUsuario: tipoUsuario === 'admin' ? 'admin' : 'comum',
    });

    return res.status(201).json({ mensagem: 'Usuário criado', usuario: { id: usuario.idUsuario, nome: usuario.nome, email: usuario.email, tipoUsuario: usuario.tipoUsuario } });
  } catch (error) {
    return res.status(500).json({ erro: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, senha } = req.body;
    if (!email || !senha) {
      return res.status(400).json({ erro: 'Email e senha são obrigatórios' });
    }

    const usuario = await Usuario.findOne({ where: { email } });
    if (!usuario) {
      return res.status(404).json({ erro: 'Usuário não encontrado' });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha);
    if (!senhaValida) {
      return res.status(401).json({ erro: 'Senha incorreta' });
    }

    const token = jwt.sign(
      {
        idUsuario: usuario.idUsuario,
        tipo: usuario.tipoUsuario,
      },
      process.env.JWT_SECRET || 'soda123',
      { expiresIn: '8h' }
    );

    return res.json({ mensagem: 'Login realizado', token });
  } catch (error) {
    return res.status(500).json({ erro: error.message });
  }
};

exports.listar = async (req, res) => {
  try {
    const usuarios = await Usuario.findAll({
      attributes: ['idUsuario', 'nome', 'email', 'tipoUsuario', 'createdAt', 'updatedAt'],
    });
    return res.json(usuarios);
  } catch (error) {
    return res.status(500).json({ erro: error.message });
  }
};

exports.buscar = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!id) {
      return res.status(400).json({ erro: 'ID inválido' });
    }

    if (req.usuario.idUsuario !== id && req.usuario.tipo !== 'admin') {
      return res.status(403).json({ erro: 'Acesso negado' });
    }

    const usuario = await Usuario.findByPk(id, {
      attributes: ['idUsuario', 'nome', 'email', 'tipoUsuario', 'createdAt', 'updatedAt'],
    });

    if (!usuario) {
      return res.status(404).json({ erro: 'Usuário não encontrado' });
    }

    return res.json(usuario);
  } catch (error) {
    return res.status(500).json({ erro: error.message });
  }
};

exports.editar = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { nome, email, senha, tipoUsuario } = req.body;

    if (!id) {
      return res.status(400).json({ erro: 'ID inválido' });
    }

    if (req.usuario.idUsuario !== id && req.usuario.tipo !== 'admin') {
      return res.status(403).json({ erro: 'Acesso negado' });
    }

    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ erro: 'Usuário não encontrado' });
    }

    if (email && email !== usuario.email) {
      const existe = await Usuario.findOne({ where: { email } });
      if (existe) {
        return res.status(400).json({ erro: 'Email já cadastrado' });
      }
    }

    const atualizacoes = {};
    if (nome) atualizacoes.nome = nome;
    if (email) atualizacoes.email = email;
    if (tipoUsuario && req.usuario.tipo === 'admin') {
      atualizacoes.tipoUsuario = tipoUsuario === 'admin' ? 'admin' : 'comum';
    }
    if (senha) {
      if (senha.length < 6) {
        return res.status(400).json({ erro: 'A senha deve ter pelo menos 6 caracteres' });
      }
      atualizacoes.senha = await bcrypt.hash(senha, 10);
    }

    await usuario.update(atualizacoes);
    return res.json({ mensagem: 'Usuário atualizado' });
  } catch (error) {
    return res.status(500).json({ erro: error.message });
  }
};

exports.excluir = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!id) {
      return res.status(400).json({ erro: 'ID inválido' });
    }

    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ erro: 'Usuário não encontrado' });
    }

    await usuario.destroy();
    return res.json({ mensagem: 'Usuário excluído' });
  } catch (error) {
    return res.status(500).json({ erro: error.message });
  }
};
