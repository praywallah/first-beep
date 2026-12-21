// Distinguish the physical location from the component occupying it.
export const sites={
 board:['Motherboard tray','Поддон платы','Match the board’s screw holes to the posts on the wide back plate.','Найди широкую стенку со стойками под крепёжные отверстия платы.'],
 cpu:['CPU socket','Сокет CPU','Find the square metal frame with a lever to the left of the memory slots.','Найди квадратную металлическую рамку с рычагом слева от слотов памяти.'],
 ram:['DIMM slots','Слоты DIMM','Look for four long vertical slots to the right of the CPU. The kit uses A2 and B2.','Ищи четыре вертикальных слота справа от процессора. Для этого комплекта нужны A2 и B2.'],
 ssd:['M.2 socket','Разъём M.2','Look below the processor for a short connector opposite a single screw post.','Под процессором найди короткий разъём с одной стойкой под винт напротив.'],
 paste:['CPU lid','Крышка CPU','Place the paste on the silver square on top of the installed processor.','Капля нужна в центре серебристой крышки установленного процессора.'],
 cooler:['Cooler mount','Крепление кулера','The heatsink sits directly on the processor, over the paste.','Основание кулера прижимается прямо к процессору поверх пасты.'],
 psu:['Power supply bay','Отсек блока питания','The power supply slides into the large bottom compartment below the divider.','Блок питания занимает нижний отсек под перегородкой.'],
 atx:['24-pin socket','Разъём ATX 24','Find the long 24-pin block beside the memory on the right edge.','Нужен длинный разъём на 24 контакта справа от оперативной памяти.'],
 eps:['CPU power socket','Питание процессора','Follow the CPU 4+4 cable to the eight-pin socket at the top left of the board.','Найди разъём на восемь контактов в левом верхнем углу платы. Сюда идёт CPU 4+4.'],
 gpu:['PCIe x16 slot','Слот PCIe x16','Find the long horizontal slot below the SSD. Align the rear bracket with the case.','Найди длинный горизонтальный слот под SSD. Планка карты должна совпасть с задней стенкой.'],
 pcie:['Graphics power socket','Питание видеокарты','The PCIe 6+2 plug goes on the visible outer edge of the graphics card.','Разъём PCIe 6+2 подключается к внешнему краю видеокарты.'],
 panel:['Side panel mount','Крепление боковой панели','The glass spans the open side. Look for its upper-right corner screw.','Стекло закрывает весь открытый бок. Ищи правый верхний винт на рамке корпуса.']
}
export const mismatch={
 board:['The tray is a mounting surface, with no power or data contacts.','На поддоне только крепления. Контактов питания и передачи данных здесь нет.'],
 cpu:['The socket holds a processor by its edges.','Эта рамка удерживает процессор за края.'],
 ram:['DIMM slots only accept the notched edge of a memory stick.','В DIMM входит край модуля памяти с ключевым вырезом.'],
 ssd:['The short socket accepts a flat M.2 drive.','Этот короткий разъём рассчитан на плоский SSD M.2.'],
 paste:['Paste belongs between the CPU and heatsink.','Паста заполняет зазор между процессором и радиатором.'],
 cooler:['These mounts fix the heatsink to the processor.','Эти крепления прижимают радиатор к процессору.'],
 psu:['This bay is sized for the power supply.','Этот отсек рассчитан на блок питания.'],
 atx:['The 24-pin socket powers the motherboard.','Через эти 24 контакта питается материнская плата.'],
 eps:['This socket feeds the CPU through a 4+4 plug.','Через этот разъём 4+4 питается процессор.'],
 gpu:['This slot takes the gold edge of a graphics card.','Сюда входит край видеокарты с золотыми контактами.'],
 pcie:['The 6+2 connector supplies the graphics card.','Через разъём 6+2 питается видеокарта.'],
 panel:['This screw holds the side glass.','Этот винт удерживает боковое стекло.']
}
export const diagnostic={
 CPU:['Processor check','Проверка процессора','The board has power, but the CPU has not started. Inspect the 4+4 lead at the top left.','На плате есть питание, но процессор не запустился. Проверь кабель 4+4 сверху слева.','Check whether the plug covers all eight contacts.','Проверь, закрывает ли штекер все восемь контактов.'],
 DRAM:['Memory check','Проверка памяти','The processor started but could not initialize memory. Compare the height and angle of the two sticks.','Процессор запустился, но не смог инициализировать память. Сравни высоту и наклон планок с образцом.','Look at the gap between each stick and the latches.','Посмотри на зазор между планками и защёлками.'],
 VGA:['Graphics check','Проверка графики','The CPU and memory passed. This PC needs a graphics card with its own power lead.','CPU и память прошли проверку. В этом ПК видеокарте нужно отдельное питание.','Check for a gap under the 6+2 plug at the card edge.','Проверь зазор под штекером 6+2 на краю карты.'],
 BOOT:['System drive check','Поиск загрузочного диска','Graphics initialized. The firmware now needs a bootable drive. Inspect the M.2 connector below the cooler.','Графика запустилась. Теперь прошивке нужен системный диск. Проверь разъём M.2 под кулером.','Check whether the free end lies flat on the screw post.','Проверь, прижат ли свободный конец к стойке винта.']
}
export function normalizeState(raw,keys){
 const x=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
 const valid=(v,ok)=>Array.isArray(v)?[...new Set(v.filter(ok))]:[];
 const step=Number.isInteger(x.step)&&x.step>=0&&x.step<=keys.length?x.step:0;
 return {ru:typeof x.ru==='boolean'?x.ru:(globalThis.navigator?.language?.startsWith('ru')??false),step,
  passed:x.passed===true&&step===keys.length,
  errors:valid(x.errors,k=>keys.includes(k)),solved:valid(x.solved,i=>Number.isInteger(i)&&i>=0&&i<4),
  active:x.active,kit:x.kit,limit:Number.isFinite(x.limit)?Math.max(690,Math.min(1700,Math.round(x.limit/10)*10)):900}
}
