// GitHub 上保留可点击的封面，文档站可以直接播放，访问页面时不预载录像。
for (const image of document.querySelectorAll('.md-typeset a[href$=".mp4"] > img')) {
  const video = document.createElement("video")
  video.controls = true
  video.playsInline = true
  video.preload = "none"
  video.poster = image.src
  video.src = image.parentElement.href
  video.setAttribute("aria-label", image.alt)
  image.parentElement.replaceWith(video)
}

for (const link of document.querySelectorAll('.md-typeset a[href]')) {
  if (/\.(zip|jar|bbmodel)$/.test(link.pathname) || (link.pathname.endsWith(".mp4") && link.textContent.startsWith("下载"))) {
    link.download = ""
  }
}

// 窄屏下按行展示说明表，保留多列测试数据的横向对照。
for (const table of document.querySelectorAll(".md-typeset table")) {
  const columns = table.tHead?.rows[0]?.cells
  if (!columns || columns.length > 4) continue
  table.dataset.guide = ""
  for (const row of table.tBodies[0].rows) {
    for (const cell of row.cells) {
      cell.dataset.label = columns[cell.cellIndex].textContent
    }
  }
}

// 从紧邻的 JSON 示例取默认值，始终保留可直接复制的完整特效文件。
function showBreathDemo(panel) {
  const code = panel.nextElementSibling.querySelector("pre code")
  const original = JSON.parse(code.textContent)
  const values = new Map()
  for (const field of code.querySelectorAll(".nt")) {
    let token = field.nextElementSibling?.nextElementSibling
    while (token?.matches(".w")) token = token.nextElementSibling
    if (token?.matches(".mf, .mi")) values.set(JSON.parse(field.textContent), token)
  }
  if (!values.has("length") || !values.has("endRadius")) return

  panel.innerHTML = `
    <div class="demo-title"><strong>吐息侧视图</strong><button type="button">恢复原值</button></div>
    <svg viewBox="0 0 600 220" aria-hidden="true">
      <defs>
        <pattern id="block" width="45" height="45" patternUnits="userSpaceOnUse" x="30" y="110">
          <path d="M 0 45 V 0 H 45" fill="none" stroke="#739bb6" stroke-opacity=".38"/>
        </pattern>
      </defs>
      <rect width="600" height="220" fill="url(#block)"/>
      <g opacity=".87"><polygon fill="#3162ee"/><polygon fill="#35f9e8"/><polygon fill="#f3fffc"/></g>
      <path d="M30 110 H575" stroke="#80aeda" stroke-dasharray="4 5"/>
      <circle cx="30" cy="110" r="5" stroke="#fff" fill="#007657" stroke-width="2"/>
      <text x="20" y="24" font-size="16" fill="#cdf2ed">crest.prism</text>
    </svg>
    <label>长度<input type="range" min="1" max="12" step=".25" name="length"><output></output></label>
    <label>末端半径<input type="range" min=".25" max="2.25" step=".05" name="endRadius"><output></output></label>
    <small>每个方格代表 1 格。拖动滑块会更新下方 JSON，可直接复制。示意图仅显示轮廓比例。</small>`
  const sliders = panel.querySelectorAll("input")
  function draw() {
    for (const input of sliders) {
      values.get(input.name).textContent = input.value
      input.nextElementSibling.value = input.value + " 格"
    }
    const x = 30 + sliders[0].value * 45
    panel.querySelectorAll("polygon").forEach((polygon, index) => {
      const scale = 45 * [1, .68, .32][index]
      const start = original.startRadius * scale
      const end = sliders[1].value * scale
      polygon.setAttribute("points", `30,${110-start} ${x},${110-end} ${x},${110+end} 30,${110+start}`)
    })
  }
  function reset() {
    for (const input of sliders) input.value = original[input.name]
    draw()
  }
  panel.addEventListener("input", draw)
  panel.querySelector("button").addEventListener("click", reset)
  reset()
}

const demo = document.getElementById("breath-demo")
if (demo) showBreathDemo(demo)
