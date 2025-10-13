# 🚀 Guía de Deployment - EcoRewards

## 📋 Resumen

Esta guía te ayudará a subir el proyecto EcoRewards a GitHub y desplegarlo en Vercel.

## 🔧 Preparación

### 1. Archivos de Configuración

Los siguientes archivos ya están creados:
- ✅ `.gitignore` - Ignora archivos innecesarios
- ✅ `README.md` - Documentación del proyecto
- ✅ `LICENSE` - Licencia MIT
- ✅ `frontend/vercel.json` - Configuración de Vercel
- ✅ `frontend/package.json` - Scripts de build

### 2. Variables de Entorno

**IMPORTANTE**: No subas tu clave privada a GitHub.

```bash
# contracts/.env (NO subir a GitHub)
PRIVATE_KEY=tu_clave_privada_sin_0x
```

## 📤 Subir a GitHub

### Paso 1: Inicializar Git
```bash
cd EcoRewards
git init
git add .
git commit -m "Initial commit: EcoRewards project"
```

### Paso 2: Crear Repositorio en GitHub
1. Ve a [GitHub](https://github.com)
2. Click "New repository"
3. Nombre: `EcoRewards`
4. Descripción: `Sistema de incentivos de reciclaje para Lima, Perú`
5. Público
6. **NO** inicializar con README

### Paso 3: Conectar y Subir
```bash
git remote add origin https://github.com/tu-usuario/EcoRewards.git
git branch -M main
git push -u origin main
```

## 🌐 Deploy en Vercel

### Opción 1: Deploy Automático desde GitHub

1. Ve a [Vercel](https://vercel.com)
2. Click "New Project"
3. Importa tu repositorio `EcoRewards`
4. Configuración automática:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Click "Deploy"

### Opción 2: Deploy Manual

```bash
# Instalar Vercel CLI
npm install -g vercel

# Deploy desde frontend
cd frontend
vercel

# Seguir las instrucciones:
# - Link to existing project? N
# - Project name: ecorewards
# - Directory: ./
# - Override settings? N
```

### Opción 3: Deploy desde GitHub Actions

Crea `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
        cache-dependency-path: frontend/package-lock.json
    
    - name: Install dependencies
      run: |
        cd frontend
        npm ci
    
    - name: Build
      run: |
        cd frontend
        npm run build
    
    - name: Deploy to Vercel
      uses: amondnet/vercel-action@v25
      with:
        vercel-token: ${{ secrets.VERCEL_TOKEN }}
        vercel-org-id: ${{ secrets.ORG_ID }}
        vercel-project-id: ${{ secrets.PROJECT_ID }}
        working-directory: frontend
```

## 🔗 URLs de Deploy

### Vercel
- **Producción**: `https://ecorewards.vercel.app`
- **Preview**: `https://ecorewards-git-main-tu-usuario.vercel.app`

### Alternativas
- **Netlify**: Conectar repositorio GitHub
- **GitHub Pages**: `https://tu-usuario.github.io/EcoRewards`
- **Firebase Hosting**: `https://ecorewards.web.app`

## ⚙️ Configuración de Dominio Personalizado

### En Vercel
1. Ve a Project Settings
2. Click "Domains"
3. Agrega tu dominio: `ecorewards.com`
4. Configura DNS según instrucciones

### DNS Configuration
```
Type: CNAME
Name: www
Value: cname.vercel-dns.com

Type: A
Name: @
Value: 76.76.19.61
```

## 🔒 Variables de Entorno en Vercel

### Para Producción
1. Ve a Project Settings > Environment Variables
2. Agrega:
   - `NODE_ENV`: `production`
   - `REACT_APP_CONTRACT_ADDRESS`: `0xC493Bc023aA52D6446aC4D92FB8704F31A4d754E`
   - `REACT_APP_NETWORK`: `passetHubTestnet`

## 📊 Monitoreo y Analytics

### Vercel Analytics
```bash
# Instalar Vercel Analytics
cd frontend
npm install @vercel/analytics

# Agregar a main.tsx
import { Analytics } from '@vercel/analytics/react';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <Analytics />
  </StrictMode>
);
```

### Google Analytics
```html
<!-- En index.html -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

## 🚨 Troubleshooting

### Error de Build
```bash
# Limpiar cache
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Error de Dependencias
```bash
# Verificar versiones
node --version  # Debe ser 18+
npm --version   # Debe ser 9+
```

### Error de Vercel
```bash
# Verificar configuración
vercel --version
vercel env ls
```

## 📈 Optimizaciones

### Performance
- ✅ Code splitting automático
- ✅ Lazy loading de componentes
- ✅ Optimización de imágenes
- ✅ Minificación de CSS/JS

### SEO
- ✅ Meta tags optimizados
- ✅ Open Graph tags
- ✅ Sitemap.xml
- ✅ robots.txt

### Security
- ✅ HTTPS automático
- ✅ Headers de seguridad
- ✅ CSP (Content Security Policy)

## 🎯 Checklist de Deploy

- [ ] Repositorio en GitHub
- [ ] Variables de entorno configuradas
- [ ] Build exitoso localmente
- [ ] Deploy en Vercel
- [ ] Dominio configurado (opcional)
- [ ] Analytics configurado
- [ ] Pruebas en producción
- [ ] Documentación actualizada

## 🔄 CI/CD Pipeline

### Automatización
1. **Push a main** → Deploy automático
2. **Pull Request** → Preview deployment
3. **Tags** → Deploy a staging
4. **Releases** → Deploy a producción

### Notificaciones
- Slack/Discord para deploys
- Email para errores
- GitHub Issues para fallos

## 📞 Soporte

Si tienes problemas con el deployment:

1. Revisa los logs de Vercel
2. Verifica las variables de entorno
3. Consulta la documentación de Vercel
4. Abre un issue en GitHub

---

**¡Tu proyecto EcoRewards estará disponible en todo el mundo! 🌍**
