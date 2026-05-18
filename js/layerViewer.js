function buildLayerViewer() {
  if (layerViewer.show) {
    const getSupportingLayer = (id) => {
      if (typeof app.ensureSupportingLayer === 'function') {
        return app.ensureSupportingLayer(id);
      }
      if (app.supportingLayers && app.supportingLayers.findSublayerById) {
        return app.supportingLayers.findSublayerById(id);
      }
      return null;
    };

    // build the layer viewer TOC
    require(['esri/request'], function (esriRequest) {
      esriRequest(layerViewer.url + '/layers?f=pjson', {
        responseType: 'json',
      })
        .then(function (response) {
          console.log(response);
          // The requested data
          let layerJson = response.data;
          layerJson.layers.unshift({
            name: 'Bathymetry',
            id: 199,
          });
          layerJson.layers.unshift({
            name: 'Nautical Charts (NOAA ENC)',
            id: 99,
          });
          // Find the top level headers and layers
          let topGroup = [];
          let opacityClass = '';
          if (layerViewer.location == 'sidebar') {
            document.querySelector('#innerContent').insertAdjacentHTML(
              'beforeend',
              `
		      			<section>
			      			<div class="layer-viewer-overmap-label">${layerViewer.title}</div>
			      			<div id="layer-viewer-wrap" class="layer-viewer-wrap"></div>
			      		</section>
		      		`,
            );
            opacityClass = 'opacity-flex';
          }
          if (layerViewer.location == 'overmap') {
            const overmapHost =
              document.querySelector('#viewDiv') ||
              document.querySelector('#map-div');
            if (!overmapHost) {
              console.warn('Layer viewer host container not found.');
              return;
            }
            overmapHost.insertAdjacentHTML(
              'beforeend',
              `
		      			<div id="overmap-wrap">
		      				<div id="overmap-toggle" class="esri-expand__panel">
	      						<div id="overmap-toggle-button" title="Collapse" role="button" tabindex="0" class="esri-widget--button">
	      							<span aria-hidden="true" class="esri-collapse__icon esri-icon-collection"></span>
		      						<span class="esri-icon-font-fallback-text">Expand</span>
	      						</div>
		      				</div>
		      				<div id="layer-viewer-overmap-wrap" style="display:none;">
			      				<div class="layer-viewer-overmap-label">${layerViewer.title}</div>
		      					<div id="layer-viewer-wrap" class="layer-viewer-wrap layer-viewer-overmap">
		      					</div>
		      				</div>  					
		      			</div>
		      		`,
            );
            document
              .querySelector('#overmap-toggle-button')
              .addEventListener('click', (tb) => {
                if (tb.target.classList.contains('esri-icon-collapse')) {
                  document.getElementById('overmap-toggle-button').innerHTML = `
		      					<span aria-hidden="true" class="esri-collapse__icon esri-icon-collection"></span>
		      					<span class="esri-icon-font-fallback-text">Expand</span>
		      				`;
                  document.getElementById('overmap-toggle-button').title =
                    'Supporting Layers';
                  document.getElementById(
                    'layer-viewer-overmap-wrap',
                  ).style.display = 'none';
                }
                if (tb.target.classList.contains('esri-icon-collection')) {
                  document.getElementById('overmap-toggle-button').innerHTML = `
		      					<span aria-hidden="true" class="esri-collapse__icon esri-expand__icon--expanded esri-icon-collapse"></span>
	      						<span class="esri-icon-font-fallback-text">Collapse</span>
		      				`;
                  document.getElementById(
                    'layer-viewer-overmap-wrap',
                  ).style.display = 'block';
                  document.getElementById('overmap-toggle-button').title =
                    'Collapse';
                }
              });
            opacityClass = 'opacity-stacked';
            if (layerViewer.expand) {
              document.getElementById('overmap-toggle-button').innerHTML = `
		      					<span aria-hidden="true" class="esri-collapse__icon esri-expand__icon--expanded esri-icon-collapse"></span>
	      						<span class="esri-icon-font-fallback-text">Collapse</span>
		      				`;
              document.getElementById(
                'layer-viewer-overmap-wrap',
              ).style.display = 'block';
              document.getElementById('overmap-toggle-button').title =
                'Collapse';
            }
          }
          layerJson.layers.forEach((l) => {
            // add layer to layer viewer if it's id is not present in the skip array
            console.log(l);
            if (layerViewer.skipLayers.indexOf(l.id) == -1) {
              // Group Layers with no parents
              if (l.type == 'Group Layer' && !l.parentLayer) {
                //topGroup.push(l)
                document.querySelector('#layer-viewer-wrap').insertAdjacentHTML(
                  'beforeend',
                  `
			               		<div>
			                  		<div class="layer-viewer-row top-group-title group-title" id="group-title-${l.id}"><i class="fas fa-caret-right"></i><i class="fas fa-caret-down" style="display:none;"></i><span class="top-group-label">${l.name}</span></div>
			                  		<div id="layerGroup-${l.id}" class="group-${l.id} group-wrap"></div>
			               		</div>
			            	`,
                );
              }
              // Feature/Raster Layers with no parents
              if (l.type != 'Group Layer' && !l.parentLayer) {
                document.querySelector('#layer-viewer-wrap').insertAdjacentHTML(
                  'beforeend',
                  `
								<div class="flex1 layer-viewer-row" style="position:relative;">
						    		<label class="form-component" for="sup_cb_-_${l.id}">
						        		<input type="checkbox" class="sup_cb" id="sup_cb_-_${l.id}" name="sup_cb${l.id}" value="${l.id}"><span class="check"></span>
						        		<span class="form-text under">${l.name}</span>
						      		</label>
						      		<a id="lvi-${l.id}" class="layer-viewer-info">...</a>
						      		<div class="info-dropdown">
												<div class="opacity-slidecontainer">
												<div id="closeInfo" style="color:red; font-weight:bold">X &nbsp;</div>
												<div class="opacity-header" style="flex:1; min-width: 150px;" id="opacity-title-${l.id}"></div>
												
						      				<div class="${opacityClass}">
						      					<div class="opacity-header opacity-slide-header">Opacity:</div>
		  										<input type="range" min="0" max="1" step=".1" value=".7" class="opacity-slider" id="oslider-${l.id}">
												
												</div>
											
												
										</div>
										
						   				<div class="description-wrap" id="desc-wrap-${l.id}">
						   					<span class="opacity-header">Description:</span> <span id="layer-desc-${l.id}"></span>
						   				</div>
						   			</div>
						   		</div>
							`,
                );
              }
              // Group Layers with Group Layers for parents
              if (l.type == 'Group Layer' && l.parentLayer) {
                console.log(l);
                if (document.querySelector(`#layerGroup-${l.parentLayer.id}`)) {
                  document
                    .querySelector(`#layerGroup-${l.parentLayer.id}`)
                    .insertAdjacentHTML(
                      'beforeend',
                      `
		                     		<div class="group-indent">
		                     			<div class="layer-viewer-row top-group-title group-title" id="group-title-${l.id}"><i class="fas fa-caret-right"></i><i class="fas fa-caret-down" style="display:none;"></i><span class="group-label">${l.name}</span></div>
			                  			<div id="layerGroup-${l.id}" class="group-${l.id} group-wrap"></div>
		                     		</div>
		                  		`,
                    );
                }
              }
              // Feature/Raster Layers with no parents
              if (l.type != 'Group Layer' && l.parentLayer) {
                document
                  .querySelector(`#layerGroup-${l.parentLayer.id}`)
                  .insertAdjacentHTML(
                    'beforeend',
                    `
		                 		<div class="flex1 group-indent layer-viewer-row" style="position:relative;">
		                   			<label class="form-component" for="sup_cb_-_${l.id}">
		                      			<input type="checkbox" class="sup_cb" id="sup_cb_-_${l.id}" name="sup_cb${l.id}" value="${l.id}"><span class="check"></span>
		                      			<span class="form-text under">${l.name}</span>
		                   			</label>
		                   			
						      		<a id="lvi-${l.id}" class="layer-viewer-info">...</a>
						      		<div class="info-dropdown">
						      			<div class="opacity-slidecontainer">
						      				<div class="opacity-header" style="flex:1; min-width: 150px;" id="opacity-title-${l.id}"></div>
						      				<div class="${opacityClass}">
						      					<div class="opacity-header opacity-slide-header">Opacity:</div>
		  										<input type="range" min="0" max="1" step=".1" value=".7" class="opacity-slider" id="oslider-${l.id}">
											</div>
										</div>
						   				<div class="description-wrap" id="desc-wrap-${l.id}">
						   					<span class="opacity-header">Description:</span> <span id="layer-desc-${l.id}"></span>
						   				</div>
						   			</div>
		                		</div>
		               		`,
                  );
              }
            }
          });
          // Turn on all Group Layers so child layers show up when clicked
          app.supportingLayers.when(function () {
            layerJson.layers.forEach((l) => {
              console.log(l);
              if (l.id < 90) {
                if (l.type == 'Group Layer') {
                  return;
                }
                var sublayer = getSupportingLayer(l.id);
                if (sublayer) {
                  sublayer.visible = false;
                }
              } else if (l.id == 199 && app.bathymetry) {
                app.bathymetry.visible = false;
              }
            });

            // Checkboxes for supporting layer visibility
            document
              .querySelectorAll('#layer-viewer-wrap .sup_cb')
              .forEach((cb) =>
                cb.addEventListener('click', () => {
                  if (cb.value < 90) {
                    let sublayer = getSupportingLayer(parseInt(cb.value));
                    if (sublayer) {
                      sublayer.visible = cb.checked;
                    }
                  } else {
                    if (cb.value == 99) {
                      app.noaaCharts.visible = cb.checked;
                    }
                    if (cb.value == 199 && app.bathymetry) {
                      app.bathymetry.visible = cb.checked;
                    }
                  }
                }),
              );
            // Open and close Group Layers
            document.querySelectorAll('.group-title').forEach((gr) =>
              gr.addEventListener('click', () => {
                if (
                  gr.parentNode.querySelector('.fa-caret-down').style.display ==
                  'none'
                ) {
                  gr.parentNode.querySelector('.group-wrap').style.display =
                    'block';
                  gr.parentNode.querySelector('.fa-caret-down').style.display =
                    'inline-block';
                  gr.parentNode.querySelector('.fa-caret-right').style.display =
                    'none';
                } else {
                  gr.parentNode.querySelector('.group-wrap').style.display =
                    'none';
                  gr.parentNode.querySelector('.fa-caret-down').style.display =
                    'none';
                  gr.parentNode.querySelector('.fa-caret-right').style.display =
                    'inline-block';
                }
              }),
            );
            // Layer viewer info click
            document.querySelectorAll('.layer-viewer-info').forEach((info) =>
              info.addEventListener('click', () => {
                console.log(info);
                let id = info.id.split('-').pop();
                if (id < 90) {
                  esriRequest(app.url + '/' + id + '?f=pjson', {
                    responseType: 'json',
                  })
                    .then(function (li) {
                      let des = li.data.description;
                      if (des.length == 0) {
                        des = 'None provided';
                      }
                      let sublayer = getSupportingLayer(parseInt(id));
                      let op = sublayer ? sublayer.opacity : 0.7;
                      document.getElementById(`oslider-${id}`).value = op;
                      document.querySelector(`#layer-desc-${id}`).innerHTML =
                        des;
                      document.querySelector(`#opacity-title-${id}`).innerHTML =
                        li.data.name;
                      let h =
                        document.querySelector(`#opacity-title-${id}`)
                          .offsetHeight + 11;
                      document.getElementById(
                        `desc-wrap-${id}`,
                      ).style.marginTop = h + 'px';
                    })
                    .catch(function (error) {
                      console.error('Failed to load layer info:', error);
                    });
                } else {
                  if (id == 99) {
                    let op = app.noaaCharts.opacity;
                    document.getElementById(`oslider-${id}`).value = op;
                    document.querySelector(`#layer-desc-${id}`).innerHTML =
                      `NOAA ENC® Viewer provides a continuous depiction of the U.S. coastal waters as displayed on electronic chart systems. Included ENCs are include all of the latest Notice to Mariners corrections and are updated weekly on Friday afternoons. Please be aware there may be service downtime during this update period. <strong>This layer will not display in the legend</strong>. For more information visit the <a href="https://www.nauticalcharts.noaa.gov/ENCOnline" target="_blank">NOAA ENC Viewer website</a>. `;
                    document.querySelector(`#opacity-title-${id}`).innerHTML =
                      'Nautical Charts (NOAA ENC)';
                    let h =
                      document.querySelector(`#opacity-title-${id}`)
                        .offsetHeight + 51;
                    document.getElementById(`desc-wrap-${id}`).style.marginTop =
                      h + 'px';
                  } else if (id == 199 && app.bathymetry) {
                    let op = app.bathymetry.opacity;
                    document.getElementById(`oslider-${id}`).value = op;
                    document.querySelector(`#layer-desc-${id}`).innerHTML =
                      `Bathymetry from CCS Rasters 1 (MapServer layer 85).`;
                    document.querySelector(`#opacity-title-${id}`).innerHTML =
                      'Bathymetry';
                    let h =
                      document.querySelector(`#opacity-title-${id}`)
                        .offsetHeight + 11;
                    document.getElementById(`desc-wrap-${id}`).style.marginTop =
                      h + 'px';
                  }
                }
                info.parentNode.querySelector('.info-dropdown').style.display =
                  'block';
              }),
            );
            // hide info popup when mouse leaves
            document.querySelectorAll('.info-dropdown').forEach((row) =>
              row.addEventListener('click', () => {
                document.querySelectorAll('.info-dropdown').forEach((info) => {
                  info.style.display = 'none';
                });
              }),
            );

            document.querySelectorAll('.opacity-slider').forEach((slider) =>
              slider.addEventListener('mouseup', () => {
                let op = slider.value;
                let id = slider.id.split('-').pop();
                if (id == 99) {
                  app.noaaCharts.opacity = op;
                } else if (id == 199 && app.bathymetry) {
                  app.bathymetry.opacity = op;
                } else {
                  let sublayer = getSupportingLayer(parseInt(id));
                  if (sublayer) {
                    sublayer.opacity = op;
                  }
                }
              }),
            );

            // trigger control clicks from app.obj
            buildFromState();
          });
        })
        .catch(function (error) {
          console.error('Failed to build layer viewer:', error);
        });
    });
  } else {
    // trigger control clicks from app.obj
    buildFromState();
  }
}
