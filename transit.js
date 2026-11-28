$(document).ready(function(){
   loadAllStations(); 
   $("#station").on("change", function(event){
        let stationAbbr = event.currentTarget.value;
       $("#trains").html("");
        requestData(stationAbbr);
   });
});

function loadAllStations() {
    stations.forEach(station => buildSelectOptionTag(station));
};

function buildSelectOptionTag(station) {
    const optionTag = "<option value = '" + station.stationAbbr + "'>" + station.stationName + "</option>";
    $("#station").append(optionTag);
};

 
function displayEachArrival(arrival) {
    const minutes = arrival.minutes;
    const platform = arrival.platform;
    const len = arrival.length;
    const hexcolor = arrival.hexcolor;

    let elt = "";
    elt += "<strong>Time:</strong> " + minutes + " minutes away.";
    
    elt += "<br/><strong>Platform:</strong> " + platform;
    elt += " | <strong>Length:</strong> " + len;
    $("#trains").append("<li><div style='display: flex;'><div class='trainBox' style='background-color: " + hexcolor + "'></div><div class='trainInfo'>" + elt + "</div></div></li>");
};

function displayEachTrain(train) {
    const dest = train.destination;
    $("#trains").append("<li data-role='list-divider' style='font-size: 1.5em;'>" + dest + "</li>");
    const arrivalsList = train.estimate;
    arrivalsList.forEach(each_arrival => displayEachArrival(each_arrival));
    $("#trains").listview().listview('refresh');

};

// Only the newest station request may change the list, so a slow answer for a
// station picked earlier can't land on top of the one picked now.
let latestRequestId = 0;

function requestData(stationAbbr) {
    // Departures come from our own /api/etd function, which adds the BART API key server-side.
    const requestId = ++latestRequestId;
    $.getJSON("/api/etd", { orig: stationAbbr })
        .done(function (data) {
            if (requestId !== latestRequestId) return;
            const station = data && data.root && data.root.station && data.root.station[0];
            const trains = (station && station.etd) || [];
            if (trains.length === 0) {
                showMessage("No departures from this station right now.");
                return;
            }
            trains.forEach(each_train => displayEachTrain(each_train));
        })
        .fail(function (xhr) {
            if (requestId !== latestRequestId) return;
            const error = xhr.responseJSON && xhr.responseJSON.error;
            showMessage(error || "Couldn't load train times. Try again in a minute.");
        });
};

function showMessage(text) {
    $("#trains").append($("<li>").text(text));
    $("#trains").listview().listview('refresh');
};
