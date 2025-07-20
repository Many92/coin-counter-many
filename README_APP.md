# 💰 Contador de Monedas

Una aplicación móvil moderna desarrollada con **Quasar Framework** y **Vue 3** que permite contar y sumar diferentes denominaciones de dinero de manera fácil y rápida.

## 🚀 Características

### ✨ Funcionalidades Principales

- **Múltiples Monedas**: Soporte para USD, EUR, MXN, CUP y monedas personalizadas
- **Denominaciones Completas**: Billetes y monedas de cada tipo de cambio
- **Contador Inteligente**: Interfaz intuitiva con botones +/- y entrada manual
- **Cálculos Automáticos**: Total automático por denominación y general
- **Diseño Responsivo**: Optimizado para dispositivos móviles y desktop
- **📋 Persistencia**: Sesiones guardadas automáticamente con LocalStorage
- **🎛️ Panel de Configuración**: Sidebar con gestión completa de funciones
- **💰 Monedas Personalizadas**: Crear, editar y eliminar monedas propias
- **📊 Gestión de Sesiones**: Ver, cargar y eliminar sesiones guardadas
- **⚙️ Configuración**: Temas, autoguardado y preferencias

### 🎨 Diseño y UX

- **Material Design**: Siguiendo los principios de Google Material Design
- **Colores Distintivos**: Cada denominación tiene su color representativo
- **Iconos Intuitivos**: Diferenciación visual entre billetes y monedas
- **Feedback Visual**: Notificaciones y estados de la aplicación
- **Accesibilidad**: Diseñado pensando en todos los usuarios

## 🏗️ Arquitectura

### 📁 Estructura del Proyecto

```
src/
├── components/           # Componentes reutilizables
│   ├── CurrencySelector.vue    # Selector de monedas
│   ├── CurrencyDenominations.vue # Lista de denominaciones
│   ├── DenominationItem.vue     # Item individual de denominación
│   └── TotalSummary.vue         # Resumen de totales
├── composables/         # Lógica de negocio reutilizable
│   └── useCoinCounter.ts       # Hook principal del contador
├── stores/              # Estado global con Pinia
│   └── counter-store.ts        # Store del contador
├── types/               # Definiciones TypeScript
│   └── currency.ts             # Interfaces y tipos
├── constants/           # Datos estáticos
│   └── currencies.ts           # Monedas predefinidas
└── pages/               # Páginas de la aplicación
    └── IndexPage.vue           # Página principal
```

### 🔧 Tecnologías Utilizadas

- **Vue 3**: Framework JavaScript reactivo con Composition API
- **Quasar Framework**: Framework UI basado en Material Design
- **TypeScript**: Tipado estático para JavaScript
- **Pinia**: Store state management para Vue
- **Vite**: Build tool rápido y moderno
- **ESLint + Prettier**: Linting y formateo de código

## 🛠️ Mejores Prácticas Implementadas

### 💻 Clean Code

- **Separación de Responsabilidades**: Lógica de negocio en composables
- **Componentes Reutilizables**: Máxima reutilización de código
- **Nombres Descriptivos**: Variables y funciones con nombres claros
- **Funciones Pequeñas**: Cada función tiene una responsabilidad específica
- **Comentarios Útiles**: Documentación donde es necesaria

### 🎭 Vue 3 Best Practices

- **Composition API**: Mejor organización de la lógica reactiva
- **Script Setup**: Sintaxis más limpia y concisa
- **TypeScript**: Tipado completo en toda la aplicación
- **Reactive References**: Uso correcto de `ref` y `computed`
- **Watchers Optimizados**: Solo donde son realmente necesarios

### 🔄 State Management

- **Pinia Store**: Estado centralizado y tipado
- **Getters Computados**: Cálculos derivados optimizados
- **Actions Async**: Manejo de operaciones asíncronas
- **Mutaciones Explícitas**: Cambios de estado claros y trazables

### 📱 Mobile-First Design

- **Responsive**: Diseño que se adapta a cualquier pantalla
- **Touch-Friendly**: Botones y controles optimizados para táctil
- **Performance**: Carga rápida y transiciones suaves
- **PWA Ready**: Preparado para ser Progressive Web App

## 🚦 Instalación y Desarrollo

### Requisitos Previos

```bash
# Node.js v18 o superior
node --version

# pnpm (recomendado)
npm install -g pnpm
```

### Instalación

```bash
# Clonar el repositorio
git clone <repo-url>
cd coin-counter

# Instalar dependencias
pnpm install
```

### Desarrollo

```bash
# Servidor de desarrollo
pnpm dev

# Build para producción
pnpm build

# Linting
pnpm lint

# Formateo de código
pnpm format
```

## 🎯 Uso de la Aplicación

### 1. Seleccionar Moneda
- Elige la moneda que deseas contar desde el selector
- La aplicación mostrará todas las denominaciones disponibles

### 2. Contar Denominaciones
- Usa los botones **+** y **-** para incrementar/decrementar
- O ingresa directamente la cantidad en el campo numérico
- El total se actualiza automáticamente

### 3. Ver Resumen
- Revisa el total general de la moneda
- Ve el desglose entre billetes y monedas
- Observa la cantidad total de elementos contados

### 4. Guardar Sesión
- Haz clic en "Guardar Sesión" cuando tengas un conteo
- Asigna un nombre descriptivo a la sesión
- La sesión queda guardada para futuras consultas

## 🔮 Extensibilidad

### Agregar Nueva Moneda

```typescript
// En src/constants/currencies.ts
const nuevaMoneda: Currency = {
  code: 'ARS',
  name: 'Peso Argentino',
  symbol: '$',
  denominations: [
    { value: 1000, type: 'bill', color: '#4CAF50' },
    { value: 500, type: 'bill', color: '#FF9800' },
    // ... más denominaciones
  ],
};
```

### Agregar Funcionalidad

1. **Crear composable** para nueva lógica de negocio
2. **Extender store** si necesitas estado global
3. **Crear componentes** reutilizables para nueva UI
4. **Actualizar tipos** TypeScript según sea necesario

## 🤝 Contribución

Para contribuir al proyecto:

1. Fork el repositorio
2. Crea una rama feature (`git checkout -b feature/nueva-funcionalidad`)
3. Realiza tus cambios siguiendo las mejores prácticas
4. Ejecuta tests y linting
5. Commit tus cambios (`git commit -m 'Agregar nueva funcionalidad'`)
6. Push a la rama (`git push origin feature/nueva-funcionalidad`)
7. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo la licencia MIT. Ver el archivo `LICENSE` para más detalles.

---

**Desarrollado con ❤️ usando Quasar Framework y Vue 3**
