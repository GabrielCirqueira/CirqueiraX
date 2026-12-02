import {
  createSystem,
  defaultConfig,
  defineConfig,
  defineRecipe,
  defineSlotRecipe,
} from '@chakra-ui/react'

export const PALETTE_NAME = 'cirqueira' as const

export function paletteToken(scale: string, shade: number | string) {
  return `${PALETTE_NAME}.${scale}.${shade}`
}

const badgeRecipe = defineRecipe({
  className: 'chakra-badge',
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1',
    fontWeight: 'medium',
    letterSpacing: 'tight',
    borderRadius: 'full',
    userSelect: 'none',
    px: '2.5',
    py: '0.5',
    borderWidth: '1px',
    borderColor: 'transparent',
  },
  variants: {
    variant: {
      subtle: {
        bg: {
          _light: 'bg.muted',
          _dark: 'bg.muted',
        },
        color: {
          _light: 'colorPalette.fg',
          _dark: 'colorPalette.fg',
        },
        borderColor: {
          _light: 'border.subtle',
          _dark: 'border.subtle',
        },
      },
      surface: {
        bg: {
          _light: 'bg.muted',
          _dark: 'bg.subtle',
        },
        color: 'colorPalette.fg',
        borderColor: 'border.subtle',
      },
      outline: {
        bg: 'transparent',
        color: 'colorPalette.fg',
        borderColor: 'border.subtle',
      },
      solid: {
        bg: 'colorPalette.solid',
        color: 'colorPalette.contrast',
      },
    },
    size: {
      xs: {
        px: '2',
        py: '0.2',
        fontSize: '10px',
      },
      sm: {
        px: '2.5',
        py: '0.5',
        fontSize: '11px',
      },
      md: {
        px: '3',
        py: '1',
        fontSize: 'xs',
      },
      lg: {
        px: '3.5',
        py: '1.5',
        fontSize: 'sm',
      },
    },
  },
  defaultVariants: {
    variant: 'subtle',
    size: 'sm',
  },
})

const cardSlotRecipe = defineSlotRecipe({
  slots: ['root', 'header', 'body', 'footer', 'title', 'description'],
  base: {
    root: {
      borderRadius: '8px',
      bg: 'bg.panel',
      borderWidth: '1px',
      borderColor: 'border.subtle',
      overflow: 'hidden',
      transition: 'background 0.2s ease, border-color 0.2s ease, transform 0.2s ease',
    },
  },
})

const config = defineConfig({
  globalCss: {
    'html.dark': { colorScheme: 'dark' },
    '*': {
      scrollbarWidth: 'thin',
      scrollbarColor: 'var(--chakra-colors-border-emphasized) transparent',
    },
    '*::-webkit-scrollbar': { width: '8px', height: '8px' },
    '*::-webkit-scrollbar-track, *::-webkit-scrollbar-corner': { background: 'transparent' },
    '*::-webkit-scrollbar-thumb': {
      background: 'var(--chakra-colors-border-emphasized)',
      borderRadius: '9999px',
      border: '2px solid transparent',
      backgroundClip: 'content-box',
    },
    '*::-webkit-scrollbar-thumb:hover': { background: 'var(--chakra-colors-fg-subtle)' },
  },
  theme: {
    recipes: {
      badge: badgeRecipe,
    },
    slotRecipes: {
      card: cardSlotRecipe,
    },
    tokens: {
      fonts: {
        heading: { value: 'Poppins, ui-sans-serif, system-ui, sans-serif' },
        body: { value: 'Lato, ui-sans-serif, system-ui, sans-serif' },
        inter: { value: 'Inter, ui-sans-serif, system-ui, sans-serif' },
      },
      colors: {
        cirqueira: {
          brand: {
            50: { value: '#dbffef' },
            100: { value: '#a8fdd9' },
            200: { value: '#82eec0' },
            300: { value: '#54d39f' },
            400: { value: '#2dba84' },
            500: { value: '#009966' },
            600: { value: '#007e51' },
            700: { value: '#07633e' },
            800: { value: '#07472a' },
            900: { value: '#07321c' },
            950: { value: '#042110' },
          },
          grey: {
            0: { value: '#ffffff' },
            25: { value: '#f9fbfa' },
            50: { value: '#f2f6f4' },
            100: { value: '#e4eae6' },
            200: { value: '#cfd7d3' },
            300: { value: '#b2bab6' },
            400: { value: '#99a29d' },
            500: { value: '#7b837f' },
            600: { value: '#656b68' },
            700: { value: '#4f5451' },
            800: { value: '#383c3a' },
            900: { value: '#272a28' },
            950: { value: '#191b1a' },
          },
          stone: {
            50: { value: '#f2f6f6' },
            100: { value: '#e4e9ea' },
            200: { value: '#d0d6d7' },
            300: { value: '#b3b9ba' },
            400: { value: '#9aa1a2' },
            500: { value: '#7c8283' },
            600: { value: '#656b6b' },
            700: { value: '#4f5454' },
            800: { value: '#383b3c' },
            900: { value: '#27292a' },
            950: { value: '#191b1b' },
          },
          blue: {
            50: { value: '#ecf7ff' },
            100: { value: '#d3ecff' },
            200: { value: '#acdbff' },
            300: { value: '#68c2ff' },
            400: { value: '#00aaf8' },
            500: { value: '#008ac9' },
            600: { value: '#0071a5' },
            700: { value: '#005983' },
            800: { value: '#00405e' },
            900: { value: '#002d43' },
            950: { value: '#001d2e' },
          },
          green: {
            50: { value: '#e0ffe2' },
            100: { value: '#bcfbc0' },
            200: { value: '#9deba3' },
            300: { value: '#79d07e' },
            400: { value: '#5db762' },
            500: { value: '#429646' },
            600: { value: '#347c36' },
            700: { value: '#2a612a' },
            800: { value: '#1d451c' },
            900: { value: '#143112' },
            950: { value: '#0b2009' },
          },
          red: {
            50: { value: '#fff2ef' },
            100: { value: '#ffe0da' },
            200: { value: '#ffc5b9' },
            300: { value: '#ff9886' },
            400: { value: '#ff6753' },
            500: { value: '#db4536' },
            600: { value: '#b6352a' },
            700: { value: '#902a22' },
            800: { value: '#681c17' },
            900: { value: '#4a1310' },
            950: { value: '#330a08' },
          },
          yellow: {
            50: { value: '#fff8bc' },
            100: { value: '#f7eb91' },
            200: { value: '#e9d762' },
            300: { value: '#cfba1c' },
            400: { value: '#ceb700' },
            500: { value: '#ccb409' },
            600: { value: '#9a8700' },
            700: { value: '#605300' },
            800: { value: '#453b00' },
            900: { value: '#312900' },
            950: { value: '#211a00' },
          },
          orange: {
            50: { value: '#fff3e5' },
            100: { value: '#ffe3c2' },
            200: { value: '#ffca8a' },
            300: { value: '#f9a315' },
            400: { value: '#da8b00' },
            500: { value: '#b27000' },
            600: { value: '#935b00' },
            700: { value: '#754700' },
            800: { value: '#553200' },
            900: { value: '#3d2200' },
            950: { value: '#291500' },
          },
          pink: {
            50: { value: '#ffeffe' },
            100: { value: '#ffdafe' },
            200: { value: '#feb9ff' },
            300: { value: '#ed90f1' },
            400: { value: '#d375d9' },
            500: { value: '#b058b7' },
            600: { value: '#914798' },
            700: { value: '#723879' },
            800: { value: '#522757' },
            900: { value: '#3a1b3e' },
            950: { value: '#27102a' },
          },
          purple: {
            50: { value: '#f4f4ff' },
            100: { value: '#e6e5ff' },
            200: { value: '#d0cfff' },
            300: { value: '#b1adff' },
            400: { value: '#978ffc' },
            500: { value: '#7971d6' },
            600: { value: '#625cb2' },
            700: { value: '#4c488d' },
            800: { value: '#353366' },
            900: { value: '#252449' },
            950: { value: '#171732' },
          },
          brown: {
            50: { value: '#fff3e7' },
            100: { value: '#ffe3c7' },
            200: { value: '#ffc993' },
            300: { value: '#eca861' },
            400: { value: '#d48e42' },
            500: { value: '#b17026' },
            600: { value: '#935a1b' },
            700: { value: '#744716' },
            800: { value: '#54320e' },
            900: { value: '#3b2209' },
            950: { value: '#281604' },
          },
          cyan: {
            50: { value: '#d5ffff' },
            100: { value: '#8ffeff' },
            200: { value: '#4beff1' },
            300: { value: '#00d2d3' },
            400: { value: '#00b6b6' },
            500: { value: '#009493' },
            600: { value: '#007978' },
            700: { value: '#00605f' },
            800: { value: '#004443' },
            900: { value: '#00302f' },
            950: { value: '#00201f' },
          },
          emerald: {
            50: { value: '#dcffec' },
            100: { value: '#a9fed3' },
            200: { value: '#83eeba' },
            300: { value: '#53d499' },
            400: { value: '#29bb7f' },
            500: { value: '#009963' },
            600: { value: '#007e4f' },
            700: { value: '#00633d' },
            800: { value: '#00472a' },
            900: { value: '#03321c' },
            950: { value: '#012111' },
          },
          teal: {
            50: { value: '#d9fff4' },
            100: { value: '#9affe6' },
            200: { value: '#6bf0d2' },
            300: { value: '#20d5b4' },
            400: { value: '#00ba9b' },
            500: { value: '#00977c' },
            600: { value: '#007c65' },
            700: { value: '#00624f' },
            800: { value: '#004637' },
            900: { value: '#003126' },
            950: { value: '#002118' },
          },
          indigo: {
            50: { value: '#f0f5ff' },
            100: { value: '#dce9ff' },
            200: { value: '#bed6ff' },
            300: { value: '#8fb9ff' },
            400: { value: '#639eff' },
            500: { value: '#477fd9' },
            600: { value: '#3668b5' },
            700: { value: '#2a528f' },
            800: { value: '#1b3a67' },
            900: { value: '#122949' },
            950: { value: '#091a33' },
          },
          rose: {
            50: { value: '#fff1f1' },
            100: { value: '#ffdfdf' },
            200: { value: '#ffc3c4' },
            300: { value: '#ff959a' },
            400: { value: '#ff6374' },
            500: { value: '#da4158' },
            600: { value: '#b53247' },
            700: { value: '#8f2739' },
            800: { value: '#681b28' },
            900: { value: '#4a121c' },
            950: { value: '#330911' },
          },
          amber: {
            50: { value: '#fff4dd' },
            100: { value: '#ffe5af' },
            200: { value: '#fecd5e' },
            300: { value: '#e7ae12' },
            400: { value: '#e5ab00' },
            500: { value: '#e2a800' },
            600: { value: '#ac7e00' },
            700: { value: '#6b4d00' },
            800: { value: '#4d3600' },
            900: { value: '#372500' },
            950: { value: '#251800' },
          },
          lime: {
            50: { value: '#e2ffde' },
            100: { value: '#c0fbb8' },
            200: { value: '#a3eb98' },
            300: { value: '#80cf71' },
            400: { value: '#66b654' },
            500: { value: '#4b9537' },
            600: { value: '#3c7b28' },
            700: { value: '#30611f' },
            800: { value: '#224514' },
            900: { value: '#17300c' },
            950: { value: '#0e2006' },
          },
          violet: {
            50: { value: '#f2f4ff' },
            100: { value: '#e2e7ff' },
            200: { value: '#c9d2ff' },
            300: { value: '#a4b2ff' },
            400: { value: '#8495ff' },
            500: { value: '#6776d9' },
            600: { value: '#5361b5' },
            700: { value: '#404c8f' },
            800: { value: '#2c3668' },
            900: { value: '#1e264a' },
            950: { value: '#121833' },
          },
          musica: {
            fundo: { value: '#121212' },
            cartao: { value: '#1F1F1F' },
            cartaoElevado: { value: '#252525' },
            textoPrincipal: { value: '#FFFFFF' },
            textoSecundario: { value: '#B3B3B3' },
            textoDesabilitado: { value: '#6A6A6A' },
            verde: { value: '#1ED760' },
            verdeHover: { value: '#22E368' },
            azul: { value: '#539DF5' },
            amarelo: { value: '#FEE44F' },
            fonteSpotify: { value: '#1ED760' },
            fonteYoutubeMusic: { value: '#FF0033' },
            rosa: { value: '#FF6EC7' },
            roxo: { value: '#8E5CF7' },
            laranja: { value: '#FF7A3D' },
            ciano: { value: '#3DE0D2' },
            creme: { value: '#F6EFE2' },
            tinta: { value: '#0A0A0F' },
            vinho: { value: '#3A0F2E' },
            oceano: { value: '#0E2A4F' },
            vidro: { value: 'rgba(255, 255, 255, 0.14)' },
            vidroForte: { value: 'rgba(255, 255, 255, 0.26)' },
            sombraClara: { value: 'rgba(10, 10, 15, 0.1)' },
          },
        },
      },
    },
    semanticTokens: {
      colors: {
        bg: {
          DEFAULT: { value: { _light: '{colors.white}', _dark: '#121315' } },
          canvas: { value: { _light: '#f8f9fa', _dark: '#121315' } },
          panel: { value: { _light: '{colors.white}', _dark: '#161717' } },
          subtle: { value: { _light: '{colors.cirqueira.grey.50}', _dark: '#181A1C' } },
          muted: { value: { _light: '{colors.cirqueira.grey.100}', _dark: '#272A2E' } },
          emphasized: { value: { _light: '{colors.cirqueira.grey.200}', _dark: '#32363C' } },
        },
        border: {
          DEFAULT: {
            value: { _light: '{colors.cirqueira.grey.200}', _dark: 'rgba(255, 255, 255, 0.12)' },
          },
          muted: {
            value: { _light: '{colors.cirqueira.grey.100}', _dark: 'rgba(255, 255, 255, 0.05)' },
          },
          subtle: {
            value: { _light: '{colors.cirqueira.grey.50}', _dark: 'rgba(255, 255, 255, 0.08)' },
          },
          emphasized: {
            value: { _light: '{colors.cirqueira.grey.300}', _dark: 'rgba(255, 255, 255, 0.20)' },
          },
        },
        fg: {
          DEFAULT: { value: { _light: '{colors.cirqueira.grey.950}', _dark: '#F4F5F6' } },
          muted: { value: { _light: '{colors.cirqueira.grey.600}', _dark: '#9CA3AF' } },
          subtle: { value: { _light: '{colors.cirqueira.grey.400}', _dark: '#6B7280' } },
        },
        acento: {
          amarelo: { value: '#FEE44F' },
          verde: { value: '#1ED760' },
          azul: { value: '#539DF5' },
        },
        brand: {
          contrast: { value: '{colors.cirqueira.grey.0}' },
          fg: {
            value: {
              _light: '{colors.cirqueira.brand.700}',
              _dark: '{colors.cirqueira.brand.300}',
            },
          },
          subtle: {
            value: {
              _light: '{colors.cirqueira.brand.100}',
              _dark: '{colors.cirqueira.brand.900}',
            },
          },
          muted: {
            value: {
              _light: '{colors.cirqueira.brand.200}',
              _dark: '{colors.cirqueira.brand.800}',
            },
          },
          emphasized: {
            value: {
              _light: '{colors.cirqueira.brand.300}',
              _dark: '{colors.cirqueira.brand.700}',
            },
          },
          solid: {
            value: {
              _light: '{colors.cirqueira.brand.600}',
              _dark: '{colors.cirqueira.brand.500}',
            },
          },
          focusRing: { value: '{colors.cirqueira.brand.500}' },
        },
        blue: {
          contrast: { value: '{colors.cirqueira.grey.0}' },
          fg: {
            value: { _light: '{colors.cirqueira.blue.700}', _dark: '{colors.cirqueira.blue.300}' },
          },
          subtle: {
            value: { _light: '{colors.cirqueira.blue.100}', _dark: '{colors.cirqueira.blue.900}' },
          },
          muted: {
            value: { _light: '{colors.cirqueira.blue.200}', _dark: '{colors.cirqueira.blue.800}' },
          },
          emphasized: {
            value: { _light: '{colors.cirqueira.blue.300}', _dark: '{colors.cirqueira.blue.700}' },
          },
          solid: {
            value: { _light: '{colors.cirqueira.blue.600}', _dark: '{colors.cirqueira.blue.500}' },
          },
          focusRing: { value: '{colors.cirqueira.blue.500}' },
        },
        green: {
          contrast: { value: '{colors.cirqueira.grey.0}' },
          fg: {
            value: {
              _light: '{colors.cirqueira.green.700}',
              _dark: '{colors.cirqueira.green.300}',
            },
          },
          subtle: {
            value: {
              _light: '{colors.cirqueira.green.100}',
              _dark: '{colors.cirqueira.green.900}',
            },
          },
          muted: {
            value: {
              _light: '{colors.cirqueira.green.200}',
              _dark: '{colors.cirqueira.green.800}',
            },
          },
          emphasized: {
            value: {
              _light: '{colors.cirqueira.green.300}',
              _dark: '{colors.cirqueira.green.700}',
            },
          },
          solid: {
            value: {
              _light: '{colors.cirqueira.green.600}',
              _dark: '{colors.cirqueira.green.500}',
            },
          },
          focusRing: { value: '{colors.cirqueira.green.500}' },
        },
        red: {
          contrast: { value: '{colors.cirqueira.grey.0}' },
          fg: {
            value: { _light: '{colors.cirqueira.red.700}', _dark: '{colors.cirqueira.red.300}' },
          },
          subtle: {
            value: { _light: '{colors.cirqueira.red.100}', _dark: '{colors.cirqueira.red.900}' },
          },
          muted: {
            value: { _light: '{colors.cirqueira.red.200}', _dark: '{colors.cirqueira.red.800}' },
          },
          emphasized: {
            value: { _light: '{colors.cirqueira.red.300}', _dark: '{colors.cirqueira.red.700}' },
          },
          solid: {
            value: { _light: '{colors.cirqueira.red.600}', _dark: '{colors.cirqueira.red.500}' },
          },
          focusRing: { value: '{colors.cirqueira.red.500}' },
        },
        yellow: {
          contrast: { value: '{colors.cirqueira.grey.0}' },
          fg: {
            value: {
              _light: '{colors.cirqueira.yellow.700}',
              _dark: '{colors.cirqueira.yellow.300}',
            },
          },
          subtle: {
            value: {
              _light: '{colors.cirqueira.yellow.100}',
              _dark: '{colors.cirqueira.yellow.900}',
            },
          },
          muted: {
            value: {
              _light: '{colors.cirqueira.yellow.200}',
              _dark: '{colors.cirqueira.yellow.800}',
            },
          },
          emphasized: {
            value: {
              _light: '{colors.cirqueira.yellow.300}',
              _dark: '{colors.cirqueira.yellow.700}',
            },
          },
          solid: {
            value: {
              _light: '{colors.cirqueira.yellow.600}',
              _dark: '{colors.cirqueira.yellow.500}',
            },
          },
          focusRing: { value: '{colors.cirqueira.yellow.500}' },
        },
        orange: {
          contrast: { value: '{colors.cirqueira.grey.0}' },
          fg: {
            value: {
              _light: '{colors.cirqueira.orange.700}',
              _dark: '{colors.cirqueira.orange.300}',
            },
          },
          subtle: {
            value: {
              _light: '{colors.cirqueira.orange.100}',
              _dark: '{colors.cirqueira.orange.900}',
            },
          },
          muted: {
            value: {
              _light: '{colors.cirqueira.orange.200}',
              _dark: '{colors.cirqueira.orange.800}',
            },
          },
          emphasized: {
            value: {
              _light: '{colors.cirqueira.orange.300}',
              _dark: '{colors.cirqueira.orange.700}',
            },
          },
          solid: {
            value: {
              _light: '{colors.cirqueira.orange.600}',
              _dark: '{colors.cirqueira.orange.500}',
            },
          },
          focusRing: { value: '{colors.cirqueira.orange.500}' },
        },
        pink: {
          contrast: { value: '{colors.cirqueira.grey.0}' },
          fg: {
            value: { _light: '{colors.cirqueira.pink.700}', _dark: '{colors.cirqueira.pink.300}' },
          },
          subtle: {
            value: { _light: '{colors.cirqueira.pink.100}', _dark: '{colors.cirqueira.pink.900}' },
          },
          muted: {
            value: { _light: '{colors.cirqueira.pink.200}', _dark: '{colors.cirqueira.pink.800}' },
          },
          emphasized: {
            value: { _light: '{colors.cirqueira.pink.300}', _dark: '{colors.cirqueira.pink.700}' },
          },
          solid: {
            value: { _light: '{colors.cirqueira.pink.600}', _dark: '{colors.cirqueira.pink.500}' },
          },
          focusRing: { value: '{colors.cirqueira.pink.500}' },
        },
        purple: {
          contrast: { value: '{colors.cirqueira.grey.0}' },
          fg: {
            value: {
              _light: '{colors.cirqueira.purple.700}',
              _dark: '{colors.cirqueira.purple.300}',
            },
          },
          subtle: {
            value: {
              _light: '{colors.cirqueira.purple.100}',
              _dark: '{colors.cirqueira.purple.900}',
            },
          },
          muted: {
            value: {
              _light: '{colors.cirqueira.purple.200}',
              _dark: '{colors.cirqueira.purple.800}',
            },
          },
          emphasized: {
            value: {
              _light: '{colors.cirqueira.purple.300}',
              _dark: '{colors.cirqueira.purple.700}',
            },
          },
          solid: {
            value: {
              _light: '{colors.cirqueira.purple.600}',
              _dark: '{colors.cirqueira.purple.500}',
            },
          },
          focusRing: { value: '{colors.cirqueira.purple.500}' },
        },
        brown: {
          contrast: { value: '{colors.cirqueira.grey.0}' },
          fg: {
            value: {
              _light: '{colors.cirqueira.brown.700}',
              _dark: '{colors.cirqueira.brown.300}',
            },
          },
          subtle: {
            value: {
              _light: '{colors.cirqueira.brown.100}',
              _dark: '{colors.cirqueira.brown.900}',
            },
          },
          muted: {
            value: {
              _light: '{colors.cirqueira.brown.200}',
              _dark: '{colors.cirqueira.brown.800}',
            },
          },
          emphasized: {
            value: {
              _light: '{colors.cirqueira.brown.300}',
              _dark: '{colors.cirqueira.brown.700}',
            },
          },
          solid: {
            value: {
              _light: '{colors.cirqueira.brown.600}',
              _dark: '{colors.cirqueira.brown.500}',
            },
          },
          focusRing: { value: '{colors.cirqueira.brown.500}' },
        },
        cyan: {
          contrast: { value: '{colors.cirqueira.grey.0}' },
          fg: {
            value: { _light: '{colors.cirqueira.cyan.700}', _dark: '{colors.cirqueira.cyan.300}' },
          },
          subtle: {
            value: { _light: '{colors.cirqueira.cyan.100}', _dark: '{colors.cirqueira.cyan.900}' },
          },
          muted: {
            value: { _light: '{colors.cirqueira.cyan.200}', _dark: '{colors.cirqueira.cyan.800}' },
          },
          emphasized: {
            value: { _light: '{colors.cirqueira.cyan.300}', _dark: '{colors.cirqueira.cyan.700}' },
          },
          solid: {
            value: { _light: '{colors.cirqueira.cyan.600}', _dark: '{colors.cirqueira.cyan.500}' },
          },
          focusRing: { value: '{colors.cirqueira.cyan.500}' },
        },
        emerald: {
          contrast: { value: '{colors.cirqueira.grey.0}' },
          fg: {
            value: {
              _light: '{colors.cirqueira.emerald.700}',
              _dark: '{colors.cirqueira.emerald.300}',
            },
          },
          subtle: {
            value: {
              _light: '{colors.cirqueira.emerald.100}',
              _dark: '{colors.cirqueira.emerald.900}',
            },
          },
          muted: {
            value: {
              _light: '{colors.cirqueira.emerald.200}',
              _dark: '{colors.cirqueira.emerald.800}',
            },
          },
          emphasized: {
            value: {
              _light: '{colors.cirqueira.emerald.300}',
              _dark: '{colors.cirqueira.emerald.700}',
            },
          },
          solid: {
            value: {
              _light: '{colors.cirqueira.emerald.600}',
              _dark: '{colors.cirqueira.emerald.500}',
            },
          },
          focusRing: { value: '{colors.cirqueira.emerald.500}' },
        },
        teal: {
          contrast: { value: '{colors.cirqueira.grey.0}' },
          fg: {
            value: { _light: '{colors.cirqueira.teal.700}', _dark: '{colors.cirqueira.teal.300}' },
          },
          subtle: {
            value: { _light: '{colors.cirqueira.teal.100}', _dark: '{colors.cirqueira.teal.900}' },
          },
          muted: {
            value: { _light: '{colors.cirqueira.teal.200}', _dark: '{colors.cirqueira.teal.800}' },
          },
          emphasized: {
            value: { _light: '{colors.cirqueira.teal.300}', _dark: '{colors.cirqueira.teal.700}' },
          },
          solid: {
            value: { _light: '{colors.cirqueira.teal.600}', _dark: '{colors.cirqueira.teal.500}' },
          },
          focusRing: { value: '{colors.cirqueira.teal.500}' },
        },
        indigo: {
          contrast: { value: '{colors.cirqueira.grey.0}' },
          fg: {
            value: {
              _light: '{colors.cirqueira.indigo.700}',
              _dark: '{colors.cirqueira.indigo.300}',
            },
          },
          subtle: {
            value: {
              _light: '{colors.cirqueira.indigo.100}',
              _dark: '{colors.cirqueira.indigo.900}',
            },
          },
          muted: {
            value: {
              _light: '{colors.cirqueira.indigo.200}',
              _dark: '{colors.cirqueira.indigo.800}',
            },
          },
          emphasized: {
            value: {
              _light: '{colors.cirqueira.indigo.300}',
              _dark: '{colors.cirqueira.indigo.700}',
            },
          },
          solid: {
            value: {
              _light: '{colors.cirqueira.indigo.600}',
              _dark: '{colors.cirqueira.indigo.500}',
            },
          },
          focusRing: { value: '{colors.cirqueira.indigo.500}' },
        },
        rose: {
          contrast: { value: '{colors.cirqueira.grey.0}' },
          fg: {
            value: { _light: '{colors.cirqueira.rose.700}', _dark: '{colors.cirqueira.rose.300}' },
          },
          subtle: {
            value: { _light: '{colors.cirqueira.rose.100}', _dark: '{colors.cirqueira.rose.900}' },
          },
          muted: {
            value: { _light: '{colors.cirqueira.rose.200}', _dark: '{colors.cirqueira.rose.800}' },
          },
          emphasized: {
            value: { _light: '{colors.cirqueira.rose.300}', _dark: '{colors.cirqueira.rose.700}' },
          },
          solid: {
            value: { _light: '{colors.cirqueira.rose.600}', _dark: '{colors.cirqueira.rose.500}' },
          },
          focusRing: { value: '{colors.cirqueira.rose.500}' },
        },
        amber: {
          contrast: { value: '{colors.cirqueira.grey.0}' },
          fg: {
            value: {
              _light: '{colors.cirqueira.amber.700}',
              _dark: '{colors.cirqueira.amber.300}',
            },
          },
          subtle: {
            value: {
              _light: '{colors.cirqueira.amber.100}',
              _dark: '{colors.cirqueira.amber.900}',
            },
          },
          muted: {
            value: {
              _light: '{colors.cirqueira.amber.200}',
              _dark: '{colors.cirqueira.amber.800}',
            },
          },
          emphasized: {
            value: {
              _light: '{colors.cirqueira.amber.300}',
              _dark: '{colors.cirqueira.amber.700}',
            },
          },
          solid: {
            value: {
              _light: '{colors.cirqueira.amber.600}',
              _dark: '{colors.cirqueira.amber.500}',
            },
          },
          focusRing: { value: '{colors.cirqueira.amber.500}' },
        },
        lime: {
          contrast: { value: '{colors.cirqueira.grey.0}' },
          fg: {
            value: { _light: '{colors.cirqueira.lime.700}', _dark: '{colors.cirqueira.lime.300}' },
          },
          subtle: {
            value: { _light: '{colors.cirqueira.lime.100}', _dark: '{colors.cirqueira.lime.900}' },
          },
          muted: {
            value: { _light: '{colors.cirqueira.lime.200}', _dark: '{colors.cirqueira.lime.800}' },
          },
          emphasized: {
            value: { _light: '{colors.cirqueira.lime.300}', _dark: '{colors.cirqueira.lime.700}' },
          },
          solid: {
            value: { _light: '{colors.cirqueira.lime.600}', _dark: '{colors.cirqueira.lime.500}' },
          },
          focusRing: { value: '{colors.cirqueira.lime.500}' },
        },
        violet: {
          contrast: { value: '{colors.cirqueira.grey.0}' },
          fg: {
            value: {
              _light: '{colors.cirqueira.violet.700}',
              _dark: '{colors.cirqueira.violet.300}',
            },
          },
          subtle: {
            value: {
              _light: '{colors.cirqueira.violet.100}',
              _dark: '{colors.cirqueira.violet.900}',
            },
          },
          muted: {
            value: {
              _light: '{colors.cirqueira.violet.200}',
              _dark: '{colors.cirqueira.violet.800}',
            },
          },
          emphasized: {
            value: {
              _light: '{colors.cirqueira.violet.300}',
              _dark: '{colors.cirqueira.violet.700}',
            },
          },
          solid: {
            value: {
              _light: '{colors.cirqueira.violet.600}',
              _dark: '{colors.cirqueira.violet.500}',
            },
          },
          focusRing: { value: '{colors.cirqueira.violet.500}' },
        },
        musica: {
          fundo: { value: '{colors.cirqueira.musica.fundo}' },
          cartao: { value: '{colors.cirqueira.musica.cartao}' },
          cartaoElevado: { value: '{colors.cirqueira.musica.cartaoElevado}' },
          textoPrincipal: { value: '{colors.cirqueira.musica.textoPrincipal}' },
          textoSecundario: { value: '{colors.cirqueira.musica.textoSecundario}' },
          textoDesabilitado: { value: '{colors.cirqueira.musica.textoDesabilitado}' },
          verde: { value: '{colors.cirqueira.musica.verde}' },
          verdeHover: { value: '{colors.cirqueira.musica.verdeHover}' },
          azul: { value: '{colors.cirqueira.musica.azul}' },
          amarelo: { value: '{colors.cirqueira.musica.amarelo}' },
          fonteSpotify: { value: '{colors.cirqueira.musica.fonteSpotify}' },
          fonteYoutubeMusic: { value: '{colors.cirqueira.musica.fonteYoutubeMusic}' },
          rosa: { value: '{colors.cirqueira.musica.rosa}' },
          roxo: { value: '{colors.cirqueira.musica.roxo}' },
          laranja: { value: '{colors.cirqueira.musica.laranja}' },
          ciano: { value: '{colors.cirqueira.musica.ciano}' },
          creme: { value: '{colors.cirqueira.musica.creme}' },
          tinta: { value: '{colors.cirqueira.musica.tinta}' },
          vinho: { value: '{colors.cirqueira.musica.vinho}' },
          oceano: { value: '{colors.cirqueira.musica.oceano}' },
          vidro: { value: '{colors.cirqueira.musica.vidro}' },
          vidroForte: { value: '{colors.cirqueira.musica.vidroForte}' },
          sombraClara: { value: '{colors.cirqueira.musica.sombraClara}' },
        },
      },
    },
  },
})

export const theme = createSystem(defaultConfig, config)
export const system = theme
