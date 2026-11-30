/* Daytime scroll behavior from the published app; local render lifecycle adapter. */
(() => {
  function mount(root){
    const heatmap=root.querySelector('.dashboard-heatmap');
    const scroll=heatmap?.querySelector('.dashboard-heatmap-scroll');
    if(!scroll)return;
    function showDaytimeHours(){
      if(!heatmap.open)return;
      heatmap.removeEventListener('toggle',showDaytimeHours);
      if(scroll.scrollWidth<=scroll.clientWidth)return;
      const headings=[...scroll.querySelectorAll('th[scope="col"]')];
      const morning=headings.find(heading=>heading.textContent.trim()==='08–10');
      if(morning)scroll.scrollLeft=morning.offsetLeft-headings[0].offsetLeft;
    }
    heatmap.addEventListener('toggle',showDaytimeHours);
    showDaytimeHours();
  }
  window.DemoHeatmap={mount};
})();
