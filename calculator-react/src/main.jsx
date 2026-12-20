import React from 'react'
import ReactDOM from 'react-dom/client'
import { MantineProvider, createTheme } from '@mantine/core'
import '@mantine/core/styles.css'
import 'katex/dist/katex.min.css'
import App from './App.jsx'
import './index.css'

// One place to retune the look. Keys are square-ish and large because this is
// a calculator, not a document: every control has to be an easy mouse target.
const theme = createTheme({
  primaryColor: 'blue',
  defaultRadius: 'md',
  fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  components: {
    Button: {
      defaultProps: {
        size: 'lg',
      },
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <MantineProvider theme={theme} defaultColorScheme="light">
      <App />
    </MantineProvider>
  </React.StrictMode>,
)
