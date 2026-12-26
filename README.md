## Dont Freeze My Beer

Aplicação web para estimar o tempo de resfriamento de bebidas sem passar do ponto. O projeto usa um modelo simplificado da Lei do Resfriamento de Newton, mostrando a evolução da temperatura ao longo do tempo e o tempo estimado para atingir a temperatura ideal de cada bebida.

## Funcionalidades

- Calcula tempo estimado para a temperatura ideal de cerveja, vinho e destilados.
- Considera tipo de recipiente, tamanho e método de resfriamento.
- Exibe gráfico de resfriamento e estatísticas do resultado.
- Suporte a idiomas via rotas por idioma.

## Tecnologias

- Next.js (App Router, exportação estática para o GitHub Pages) + React 19
- TypeScript
- Tailwind CSS + componentes shadcn/ui
- Gráfico em SVG próprio, sem biblioteca de gráficos

## Como rodar

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Cálculo de temperatura

O cálculo usa a [Lei do Resfriamento de Newton (OpenStax, em inglês)](https://openstax.org/books/calculus-volume-2/pages/4-3-separable-equations#fs-id1170571198014):

$$
T(t) = T_s + (T_0 - T_s) \cdot e^{-k t}
$$

Onde:

- $T_s$ é a temperatura ambiente do método (geladeira, freezer ou congelador).
- $T_0$ é a temperatura inicial da bebida.
- $t$ é o tempo em minutos.
- $k$ é a constante de resfriamento efetiva, em min⁻¹.

Os três métodos usam o mesmo cálculo de $k$, variando apenas a temperatura ambiente. A taxa e a variação com o tamanho partem de um [experimento da SINTEF](https://blog.sintef.com/energy/efficient-way-to-cool-a-drink/): água a 21°C chegou a 5°C em aproximadamente 60 minutos numa lata de 330 ml e 90 minutos numa garrafa plástica de 1,5 L, em um freezer a -20°C. O aplicativo supõe 4°C na geladeira, -6°C no congelador e -18°C no freezer:

$$
k = k_{\text{ref}} \frac{C_{\text{cerveja}}}{C_{\text{bebida}}} \frac{m_{\text{material}}}{m_{\text{alumínio}}} \left(\frac{330}{V}\right)^{\alpha} c
$$

Aqui, $V$ é o volume em ml, $k_{\text{ref}} = \ln(41/25)/60 \approx 0{,}008245$ min⁻¹ e $\alpha \approx 0{,}234$ foi ajustado aos dois recipientes e aos fatores de material adotados: 1 para alumínio e 0,95 para vidro e plástico. Esses fatores de material são hipóteses, pois os dois testes não isolam o efeito do material.

$C$ é a capacidade térmica volumétrica aproximada da bebida (densidade × calor específico), em kJ/(L·K): 4,2 para cerveja, 4,2 para vinho e 4,0 para destilado a 40%. No modelo concentrado, $k = hA/(\rho c V)$; por isso a bebida entra como $C_{\text{cerveja}}/C_{\text{bebida}}$. Misturas de água e etanol não seguem uma média linear dos dois líquidos: o calor específico fica igual ou um pouco acima do da água até cerca de 30% de etanol em massa (4,27 kJ/(kg·K) a 26,5%, contra 4,18 da água, segundo a [tabela da COBEM 2011](https://abcm.org.br/anais/cobem/2011/PDF/014301.pdf)). Com as densidades da [tabela de misturas de água e etanol (Wikipedia, em inglês)](https://en.wikipedia.org/wiki/Ethanol_(data_page)#Properties_of_aqueous_ethanol_solutions), a diferença entre as bebidas fica em poucos por cento: o destilado resfria cerca de 5% mais rápido, e vinho e cerveja ficam iguais. A versão anterior usava fatores de 0,875 para vinho e 0,75 para destilado, que deixavam essas bebidas bem mais lentas sem base física. Os calores específicos de cerveja, vinho e destilado são estimativas a partir desses dados, não medições das bebidas.

O fator comum $c \approx 2{,}74692$ ajusta a estimativa à referência prática indicada de 30 minutos para uma lata de alumínio de 350 ml, de 25°C a 4°C no freezer. Essa duração foi informada sem medição com termômetro: atingir 4°C nesse prazo é uma hipótese, não uma medição adicional da SINTEF. Para esse recipiente e bebida, $k \approx 0{,}0223386$ min⁻¹ em todos os métodos, o dobro da taxa anterior; os tempos estimados caem pela metade. O cálculo não reproduz exatamente os tempos do experimento. As estimativas para geladeira e congelador são extrapolações não validadas dessa referência.

O modelo supõe temperatura ambiente constante e temperatura uniforme na bebida. Os tempos não são calibrados para sua bebida ou equipamento e podem variar bastante. A bebida pode congelar antes da estimativa de 0°C: confira-a regularmente e não use esse tempo como limite seguro.

Na página, as equações são renderizadas em notação matemática com MathML nativo do navegador. O cálculo de $k$ mostra os fatores e o resultado para as opções selecionadas.

O tempo para atingir uma temperatura alvo é calculado isolando $t$ na equação:

$$
t = -\frac{\ln\left(\frac{T - T_s}{T_0 - T_s}\right)}{k}
$$

Se a bebida já estiver na temperatura alvo ou abaixo dela, o tempo de resfriamento adicional é zero. Caso contrário, se a temperatura alvo for menor ou igual a $T_s$, o modelo não a atinge em tempo finito.

Na geladeira, a referência prática mostrada é 4,5°C, acima da temperatura ambiente assumida. Quando o alvo não é atingível, o gráfico abrange o tempo estimado para essa referência.

O alerta de congelamento usa uma temperatura 2°C acima do ponto de congelamento aproximado de cada bebida, a partir da [tabela de pontos de congelamento de misturas de água e etanol (Wikipedia, em inglês)](https://en.wikipedia.org/wiki/Ethanol_(data_page)#Properties_of_aqueous_ethanol_solutions): cerveja (≈5%) congela perto de −2°C, então o alerta continua em 0°C; vinho (≈12%) perto de −4°C, alerta em −2°C; destilado (≈40%) perto de −23°C, então não há alerta no freezer a −18°C. O alerta só aparece quando o ambiente está abaixo dessa temperatura: uma bebida a 0°C na geladeira esquenta e não recebe alerta.

## Scripts

- `npm run dev` inicia o servidor de desenvolvimento.
- `npm run build` gera o site estático em `out/`.
- `npm run lint` verifica o código com o ESLint.
- `npm run typecheck` verifica os tipos.
- `npm test` executa os testes do modelo de resfriamento com o Vitest.
- `npm run test:seo` confere, no site gerado em `out/`, o que os buscadores leem: indexação, canonical, hreflang, títulos, textos, links e sitemap. Rode `npm run build` antes, com `PAGES_BASE_PATH=/dont-freeze-my-beer`.
- `node scripts/check-live.mjs <endereço>` confere as páginas publicadas. O workflow de deploy roda isso depois de publicar.
