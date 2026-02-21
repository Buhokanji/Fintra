# Fintra - Control inteligente de tus finanzas 🚀

**Fintra** es una aplicación web y móvil (PWA/Android) diseñada para ayudarte a gestionar tus ingresos y gastos de forma sencilla, visual y moderna. Construida con tecnologías web puras y lista para ser usada en tu dispositivo Android.

![Fintra Banner](https://via.placeholder.com/800x400.png?text=Fintra+Finance+App)

## ✨ Características Principales

- **Gestión de Movimientos**: Registra ingresos y gastos con categorías personalizadas.
- **Dashboard en Tiempo Real**: Visualiza tu balance total, ingresos y gastos de un vistazo.
- **Estadísticas Visuales**: Gráfica de dona dinámica que muestra en qué categorías gastas más dinero.
- **Filtros de Tiempo**: Consulta tus finanzas por semana, mes o historial completo.
- **Modo PWA & APK**: Instalable en Android con una experiencia fluida de aplicación nativa.
- **Respaldo de Datos**: Exporta e importa tu información en archivos JSON para que nunca pierdas tus datos.
- **Privacidad Total**: Tus datos se guardan localmente en tu dispositivo (`localStorage`).
- **Optimizado para Móvil**: Interfaz intuitiva con navegación inferior diseñada para usarse con una mano.

## 🛠️ Tecnologías Usadas

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla).
- **Gráficas**: [Chart.js](https://www.chart.js.org/).
- **Android**: [Capacitor](https://capacitorjs.com/) para la conversión a APK nativa.
- **Iconografía**: Google Fonts (Inter) y Emojis modernos.

## 📲 Cómo instalar en tu Celular

### Opción 1: Instalar como PWA (Rápido)
1. Abre el sitio web en **Google Chrome** desde tu Android.
2. Toca los tres puntos de la esquina superior derecha.
3. Selecciona **"Instalar aplicación"** o **"Añadir a pantalla de inicio"**.

### Opción 2: Generar tu propia APK
Si deseas tenerla como una aplicación oficial (.apk) instalada:
1. Clona este repositorio.
2. Asegúrate de tener **Android Studio** instalado.
3. Ejecuta en la terminal:
   ```bash
   npx cap copy
   npx cap open android
   ```
4. En Android Studio, ve a **Build > Build APK(s)**.

## 💾 Gestión de Datos
Fintra no usa servidores externos para tu privacidad. Para asegurar tus datos:
- Ve a la sección **Estadísticas**.
- Usa el botón **"Exportar"** para guardar un respaldo en tu celular.
- Si cambias de dispositivo, usa **"Importar"** para restaurar tus finanzas instantáneamente.

---
Desarrollado con ❤️ para un mejor control financiero.
