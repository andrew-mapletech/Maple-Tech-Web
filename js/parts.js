(function(){
var root=document.getElementById('parts-filters');if(!root)return;
var tables=[].slice.call(document.querySelectorAll('.stock'));
var sel={cat:document.getElementById('p-cat'),type:document.getElementById('p-type'),form:document.getElementById('p-form'),cap:document.getElementById('p-cap')};
var count=document.getElementById('parts-count');
var rows=[];
function num(s){return parseFloat(String(s).replace(/[^0-9.]/g,''))||0}
tables.forEach(function(t){
  var cat=t.querySelector('h3').textContent.trim();
  var heads=[].map.call(t.querySelectorAll('thead th'),function(h){return h.textContent.trim().toLowerCase()});
  var ix=function(n){return heads.indexOf(n)};
  var tf=t.querySelector('tfoot tr'),total={el:tf,orig:[].map.call(tf.children,function(c){return c.textContent})};
  var trs=[].map.call(t.querySelectorAll('tbody tr'),function(tr){
    var c=tr.children,g=function(n){var i=ix(n);return i<0?'':c[i].textContent.trim()};
    var r={el:tr,cat:cat,type:g('type')||g('interface'),form:g('form factor')||g('size'),cap:g('capacity'),qty:num(g('qty'))};
    rows.push(r);return r});
  t._info={rows:trs,total:total,ix:ix,heads:heads};
});
function fill(s,vals,numeric){
  var u=[];vals.forEach(function(v){if(v&&u.indexOf(v)<0)u.push(v)});
  u.sort(numeric?function(a,b){return num(a)-num(b)}:undefined);
  u.forEach(function(v){var o=document.createElement('option');o.value=v;o.textContent=v;s.appendChild(o)});
}
fill(sel.cat,rows.map(function(r){return r.cat}));
fill(sel.type,rows.map(function(r){return r.type}));
fill(sel.form,rows.map(function(r){return r.form}));
fill(sel.cap,rows.map(function(r){return r.cap}),true);
function apply(){
  var v={cat:sel.cat.value,type:sel.type.value,form:sel.form.value,cap:sel.cap.value},shown=0,items=0;
  tables.forEach(function(t){
    var i=t._info,vis=0,q=0,gb=0;
    i.rows.forEach(function(r){
      var ok=(!v.cat||r.cat===v.cat)&&(!v.type||r.type===v.type)&&(!v.form||r.form===v.form)&&(!v.cap||r.cap===v.cap);
      r.el.hidden=!ok;if(ok){vis++;q+=r.qty;gb+=num(r.cap)*r.qty}
    });
    t.hidden=!vis;shown+=vis;items+=q;
    var f=i.total.el.children,filtered=v.cat||v.type||v.form||v.cap;
    for(var k=0;k<f.length;k++)f[k].textContent=i.total.orig[k];
    if(filtered&&vis){
      var qi=i.ix('qty'),ci=i.ix('capacity');
      f[qi].textContent=q;if(ci>=0)f[ci].textContent=gb.toLocaleString('en-US')+' GB';
    }
  });
  count.textContent=shown?shown+' listing'+(shown===1?'':'s')+' · '+items+' item'+(items===1?'':'s'):'No parts match these filters. Clear a filter or send us an inquiry.';
}
root.addEventListener('change',apply);apply();
})();
