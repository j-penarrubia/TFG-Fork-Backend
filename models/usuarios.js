export default (sequelize, DataTypes) => {
  const Usuario = sequelize.define('Usuario', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      allowNull: false
    },
    correo: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true // El correo SÍ debe ser único
    },
    nombre_usuario: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    avatar_url: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    rol: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'inquilino'
    },
    perfil_completado: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false
    }
  }, {
    tableName: 'usuarios',
    timestamps: true,
    underscored: false
  });

  return Usuario;
};