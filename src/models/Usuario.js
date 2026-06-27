const { DataTypes } = require('sequelize');
const db = require('../config/database');

const Usuario = db.define('Usuario', {
  idUsuario: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nome: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true, validate: { isEmail: true } },
  senha: { type: DataTypes.STRING, allowNull: false },
  tipoUsuario: { type: DataTypes.ENUM('admin', 'comum'), allowNull: false, defaultValue: 'comum' }
}, {
  tableName: 'usuarios',
  timestamps: true
});

module.exports = Usuario;
