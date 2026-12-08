;"use strict";
class Mroute {
  constructor(oin_in) {
    this.oin = oin_in;

    this.ros_titles = {
      'dlg-route': 'Making a route from',
      'dlg-alarm': 'Alarm for'
    };

    this.ros = {
      'el': document.getElementById('route-start'),
      'ttl': document.getElementById('ros-title-cap'),
      'who': document.getElementById('ros-who'),
      'inp': document.getElementById('ros-inp'),
      'inp_hid': document.getElementById('ros-inp-lo'),
      'inp_ci': document.getElementById('ros-inp-ci'),
      'bma': document.getElementById('make-route'),
      'bde': document.getElementById('del-route'),
      'alarm': document.getElementById('alarm-go'),
      'ma': null,
      'tp_route': 'carurl'
    };

    document.getElementById('ros-title').addEventListener('click', () => {
      this.close_route_form();
    });
    document.getElementById('alarm-clo').addEventListener('click', () => {
      this.close_route_form();
    });

    this.ros.bma.addEventListener('click', this.make_route_click.bind(this));
    this.ros.inp_hid.addEventListener('keyup', this.inp_hid_route_keyup.bind(this));
    this.ros.inp.addEventListener('input', this.inp_input.bind(this));
    this.ros.bde.addEventListener('click', this.del_route_click.bind(this));
    this.ros.alarm.addEventListener('click', this.alarm_go_click.bind(this));

    document.querySelectorAll('.rs-set-btn').forEach(el => {
      if (window.fun.once(el, 'rs_set_btn_click')) return;
      el.addEventListener('click', this.rs_set_btn_click.bind(this));
    });

    this.ref_rs_btns();
  }

  ref_rs_btns() {
    const rsid = 'map-route-' + this.ros.tp_route;

    document.querySelectorAll('.rs-set-btn').forEach(el => {
      if (el.getAttribute('id') === rsid) {
        el.classList.add('ract');
        return;
      }

      el.classList.remove('ract');
    });
  }

  rs_set_btn_click(e) {
    e.preventDefault();
    e.stopPropagation();

    const btn = e.currentTarget;
    this.ros.tp_route = btn.getAttribute('data-rurl');

    this.ref_rs_btns();
  }

  cima(latlng) {
    let ret = L.circleMarker(latlng, {
      'stroke': true,
      'fill': true,
      'fillOpacity': 1,
      'fillColor': '#ffffff',
      'weight': 3,
      'color': '#2b5de5',
      'radius': 5
    }).addTo(this.oin.map);

    return ret;
  }

  map_route(geo_json) {
    let ro = L.geoJSON(geo_json, {
      'style': {
        'color': '#2b5de5',
        'weight': 10,
        'opacity': 0.5
      }
    });

    return ro;
  }

  show_route(some) {
    if (!some.ros) return;
    if (!some.ros.ma) return;
    if (!some.ros.ro) return;

    some.ros.ma.addTo(this.oin.map);
    some.ros.ro.addTo(this.oin.map);
  }

  move_start_route(some) {
    if (!some.ros) return;
    if (!some.ros.ma) return;

    this.oin.map.setView(some.ros.ma.getLatLng());
  }

  set_route_cid(some, tp) {
    let nik = some.nik;

    this.ros.ttl.innerHTML = this.ros_titles[tp];
    this.ros.who.innerHTML = nik;

    this.ros.el.setAttribute('data-cid', some.cid);
    this.ros.el.removeAttribute('class');
    this.ros.el.classList.add(tp);

    this.ros.inp.focus();

    this.show_route(some);
    this.move_start_route(some);

    if (some.rocity) {
      this.ros.inp_ci.value = some.rocity;
    }
  }

  get_route_cid() {
    const cid = this.ros.el.getAttribute('data-cid');
    return cid;
  }

  get_route_class() {
    const cls = this.ros.el.getAttribute('class');
    if (!cls) return '';
    return cls;
  }

  close_route_form() {
    this.ros.el.removeAttribute('class');
    this.ros.el.setAttribute('data-cid', '');
    this.ros.who.innerHTML = '';

    if (this.ros.ma) {
      this.oin.map.removeLayer(this.ros.ma);
      this.ros.ma = null;
    }

    this.oin.sync_litems();
  }

  clear_route(some) {
    if (!some.ros) {
      some.ros = {
        'ma': null,
        'ro': null,
        'betuser': null,
        'ds': -1
      }
      return;
    }

    if (some.ros.ma) this.oin.map.removeLayer(some.ros.ma);
    if (some.ros.ro) this.oin.map.removeLayer(some.ros.ro);

    some.ros.ma = null;
    some.ros.ro = null;
    some.ros.ds = -1;
  }

  del_route_click() {
    const cid = this.get_route_cid();

    if (cid.length == 0) return;

    const some = this.oin.uslist[cid];

    if (!some) return;

    this.clear_route(some);
    this.close_route_form();
  }

  promise_route(st, en) {
    const url = this.oin.wsmap.ws.route[this.ros.tp_route];

    const obj = {
      'coordinates': [[st.lng, st.lat], [en.lng, en.lat]]
    };

    const he = {
      'Content-Type': 'application/json; charset=utf-8',
      'Accept': 'application/json, application/geo+json, application/gpx+xml, img/png; charset=utf-8',
      'Authorization': this.oin.wsmap.ws.route.key
    }

    return axios.post(url, obj, {
      'headers': he
    });
  }

  get_dist(geo_json) {
    let sm = 0;

    geo_json.features.forEach((f) => {
      sm += parseFloat(f.properties.summary.distance);
    });

    return sm;
  }

  make_route(some, ma, betuser, cb_fun) {
    if (!some) return;
    if (!ma) return;
    if (!some.pos) return;

    this.ros.bma.classList.add('dis');

    const rm = ma.getLatLng();

    this.promise_route(some.pos, rm)
      .then(re => {
        this.clear_route(some);

        some.ros.ma = ma;
        some.ros.ro = this.map_route(re.data);
        some.ros.ds = this.get_dist(re.data);
        some.ros.betuser = betuser;

        this.close_route_form();
        this.show_route(some);
        if (cb_fun) cb_fun();

        this.ros.bma.classList.remove('dis');
      })
      .catch((err) => {
        this.oin.showLog(err, true);
        if (cb_fun) cb_fun();
        this.ros.bma.classList.remove('dis');
      });
  }

  make_route_click() {
    if (this.ros.bma.classList.contains('dis')) return;

    const cid = this.get_route_cid();

    if (cid.length == 0) return;

    const some = this.oin.uslist[cid];
    this.make_route(some, this.ros.ma, null, null);
  }

  bet_route(cids) {
    let some = this.oin.uslist[cids[0]];
    let euse = this.oin.uslist[cids[1]];
    let ma = this.cima(euse.ma.getLatLng());

    this.make_route(some, ma, euse.cid, this.oin.clear_bero.bind(this.oin));
  }

  inp_hid_route_keyup(ev) {
    const inp = ev.currentTarget;
    const val = inp.value;

    let ar = this.oin.str_to_latlng(val);
    if (!ar) return true;

    if (this.ros.ma) {
      this.oin.map.removeLayer(this.ros.ma);
      this.ros.ma = null;
    }

    const ln = L.latLng([ar[0], ar[1]]);
    let ma = this.cima(ln);

    this.ros.ma = ma;

    this.oin.map.setView(this.ros.ma.getLatLng());

    return true;
  }

  inp_input(ev) {
    const inp = ev.currentTarget;
    const val = inp.value;

    let ar = this.oin.str_to_latlng(val);
    if (!ar) return true;

    this.ros.inp_hid.value = val;
    window.fun.trigger(this.ros.inp_hid, 'keyup');
  }

  map_click_route(e) {
    let cid = this.get_route_cid();

    if (cid.length == 0) return false;

    let elal = e.latlng
    this.ros.inp.value = `${elal.lat.toFixed(4)},${elal.lng.toFixed(4)}`;

    if (this.ros.ma) {
      this.oin.map.removeLayer(this.ros.ma);
      this.ros.ma = null;
    }

    this.ros.ma = this.cima(e.latlng);
  }

  init_map_event() {
    this.oin.map.on('click', this.map_click_route.bind(this));
  }

  alarm_go_click() {
    const cid = this.get_route_cid();

    if (cid.length == 0) return;
    const some = this.oin.uslist[cid];
    if (!some) return;

    this.oin.req_alarm(some)
  }
}
