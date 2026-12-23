/** Shared formatter for decoded token values used by Markdown and graph output. */
// @ts-nocheck
function stryNS_9fa48() {
  var g = typeof globalThis === 'object' && globalThis && globalThis.Math === Math && globalThis || new Function("return this")();
  var ns = g.__stryker__ || (g.__stryker__ = {});
  if (ns.activeMutant === undefined && g.process && g.process.env && g.process.env.__STRYKER_ACTIVE_MUTANT__) {
    ns.activeMutant = g.process.env.__STRYKER_ACTIVE_MUTANT__;
  }
  function retrieveNS() {
    return ns;
  }
  stryNS_9fa48 = retrieveNS;
  return retrieveNS();
}
stryNS_9fa48();
function stryCov_9fa48() {
  var ns = stryNS_9fa48();
  var cov = ns.mutantCoverage || (ns.mutantCoverage = {
    static: {},
    perTest: {}
  });
  function cover() {
    var c = cov.static;
    if (ns.currentTestId) {
      c = cov.perTest[ns.currentTestId] = cov.perTest[ns.currentTestId] || {};
    }
    var a = arguments;
    for (var i = 0; i < a.length; i++) {
      c[a[i]] = (c[a[i]] || 0) + 1;
    }
  }
  stryCov_9fa48 = cover;
  cover.apply(null, arguments);
}
function stryMutAct_9fa48(id) {
  var ns = stryNS_9fa48();
  function isActive(id) {
    if (ns.activeMutant === id) {
      if (ns.hitCount !== void 0 && ++ns.hitCount > ns.hitLimit) {
        throw new Error('Stryker: Hit count limit reached (' + ns.hitCount + ')');
      }
      return true;
    }
    return false;
  }
  stryMutAct_9fa48 = isActive;
  return isActive(id);
}
export function formatValueNode(value: unknown): string {
  if (stryMutAct_9fa48("199")) {
    {}
  } else {
    stryCov_9fa48("199");
    if (stryMutAct_9fa48("202") ? value === null && value === undefined : stryMutAct_9fa48("201") ? false : stryMutAct_9fa48("200") ? true : (stryCov_9fa48("200", "201", "202"), (stryMutAct_9fa48("204") ? value !== null : stryMutAct_9fa48("203") ? false : (stryCov_9fa48("203", "204"), value === null)) || (stryMutAct_9fa48("206") ? value !== undefined : stryMutAct_9fa48("205") ? false : (stryCov_9fa48("205", "206"), value === undefined)))) return stryMutAct_9fa48("207") ? "Stryker was here!" : (stryCov_9fa48("207"), '');
    if (stryMutAct_9fa48("210") ? typeof value === 'object' : stryMutAct_9fa48("209") ? false : stryMutAct_9fa48("208") ? true : (stryCov_9fa48("208", "209", "210"), typeof value !== (stryMutAct_9fa48("211") ? "" : (stryCov_9fa48("211"), 'object')))) return String(value);
    if (stryMutAct_9fa48("213") ? false : stryMutAct_9fa48("212") ? true : (stryCov_9fa48("212", "213"), Array.isArray(value))) return stryMutAct_9fa48("214") ? value.map(formatValueNode).join(', ') : (stryCov_9fa48("214"), value.map(formatValueNode).filter(Boolean).join(stryMutAct_9fa48("215") ? "" : (stryCov_9fa48("215"), ', ')));
    if (stryMutAct_9fa48("218") ? false : stryMutAct_9fa48("217") ? true : stryMutAct_9fa48("216") ? isRecord(value) : (stryCov_9fa48("216", "217", "218"), !isRecord(value))) return stryMutAct_9fa48("219") ? "Stryker was here!" : (stryCov_9fa48("219"), '');
    const colorKeys = stryMutAct_9fa48("220") ? [] : (stryCov_9fa48("220"), [stryMutAct_9fa48("221") ? "" : (stryCov_9fa48("221"), 'red'), stryMutAct_9fa48("222") ? "" : (stryCov_9fa48("222"), 'green'), stryMutAct_9fa48("223") ? "" : (stryCov_9fa48("223"), 'blue'), stryMutAct_9fa48("224") ? "" : (stryCov_9fa48("224"), 'alpha')]);
    if (stryMutAct_9fa48("227") ? Object.keys(value).length > 0 || Object.keys(value).every(key => colorKeys.includes(key)) : stryMutAct_9fa48("226") ? false : stryMutAct_9fa48("225") ? true : (stryCov_9fa48("225", "226", "227"), (stryMutAct_9fa48("230") ? Object.keys(value).length <= 0 : stryMutAct_9fa48("229") ? Object.keys(value).length >= 0 : stryMutAct_9fa48("228") ? true : (stryCov_9fa48("228", "229", "230"), Object.keys(value).length > 0)) && (stryMutAct_9fa48("231") ? Object.keys(value).some(key => colorKeys.includes(key)) : (stryCov_9fa48("231"), Object.keys(value).every(stryMutAct_9fa48("232") ? () => undefined : (stryCov_9fa48("232"), key => colorKeys.includes(key))))))) {
      if (stryMutAct_9fa48("233")) {
        {}
      } else {
        stryCov_9fa48("233");
        const red = readFiniteNumber(value, stryMutAct_9fa48("234") ? "" : (stryCov_9fa48("234"), 'red'), 0);
        const green = readFiniteNumber(value, stryMutAct_9fa48("235") ? "" : (stryCov_9fa48("235"), 'green'), 0);
        const blue = readFiniteNumber(value, stryMutAct_9fa48("236") ? "" : (stryCov_9fa48("236"), 'blue'), 0);
        const alpha = readFiniteNumber(value, stryMutAct_9fa48("237") ? "" : (stryCov_9fa48("237"), 'alpha'), 1);
        if (stryMutAct_9fa48("240") ? (red === null || green === null || blue === null) && alpha === null : stryMutAct_9fa48("239") ? false : stryMutAct_9fa48("238") ? true : (stryCov_9fa48("238", "239", "240"), (stryMutAct_9fa48("242") ? (red === null || green === null) && blue === null : stryMutAct_9fa48("241") ? false : (stryCov_9fa48("241", "242"), (stryMutAct_9fa48("244") ? red === null && green === null : stryMutAct_9fa48("243") ? false : (stryCov_9fa48("243", "244"), (stryMutAct_9fa48("246") ? red !== null : stryMutAct_9fa48("245") ? false : (stryCov_9fa48("245", "246"), red === null)) || (stryMutAct_9fa48("248") ? green !== null : stryMutAct_9fa48("247") ? false : (stryCov_9fa48("247", "248"), green === null)))) || (stryMutAct_9fa48("250") ? blue !== null : stryMutAct_9fa48("249") ? false : (stryCov_9fa48("249", "250"), blue === null)))) || (stryMutAct_9fa48("252") ? alpha !== null : stryMutAct_9fa48("251") ? false : (stryCov_9fa48("251", "252"), alpha === null)))) return stryMutAct_9fa48("253") ? "Stryker was here!" : (stryCov_9fa48("253"), '');
        if (stryMutAct_9fa48("257") ? alpha >= 0.9999 : stryMutAct_9fa48("256") ? alpha <= 0.9999 : stryMutAct_9fa48("255") ? false : stryMutAct_9fa48("254") ? true : (stryCov_9fa48("254", "255", "256", "257"), alpha < 0.9999)) return stryMutAct_9fa48("258") ? `` : (stryCov_9fa48("258"), `rgba(${Math.round(stryMutAct_9fa48("259") ? red / 255 : (stryCov_9fa48("259"), red * 255))}, ${Math.round(stryMutAct_9fa48("260") ? green / 255 : (stryCov_9fa48("260"), green * 255))}, ${Math.round(stryMutAct_9fa48("261") ? blue / 255 : (stryCov_9fa48("261"), blue * 255))}, ${alpha.toFixed(2)})`);
        return stryMutAct_9fa48("262") ? `` : (stryCov_9fa48("262"), `#${channelHex(red)}${channelHex(green)}${channelHex(blue)}`);
      }
    }
    if (stryMutAct_9fa48("265") ? typeof value.unit === 'string' || Object.keys(value).every(key => key === 'unit' || key === 'value') : stryMutAct_9fa48("264") ? false : stryMutAct_9fa48("263") ? true : (stryCov_9fa48("263", "264", "265"), (stryMutAct_9fa48("267") ? typeof value.unit !== 'string' : stryMutAct_9fa48("266") ? true : (stryCov_9fa48("266", "267"), typeof value.unit === (stryMutAct_9fa48("268") ? "" : (stryCov_9fa48("268"), 'string')))) && (stryMutAct_9fa48("269") ? Object.keys(value).some(key => key === 'unit' || key === 'value') : (stryCov_9fa48("269"), Object.keys(value).every(stryMutAct_9fa48("270") ? () => undefined : (stryCov_9fa48("270"), key => stryMutAct_9fa48("273") ? key === 'unit' && key === 'value' : stryMutAct_9fa48("272") ? false : stryMutAct_9fa48("271") ? true : (stryCov_9fa48("271", "272", "273"), (stryMutAct_9fa48("275") ? key !== 'unit' : stryMutAct_9fa48("274") ? false : (stryCov_9fa48("274", "275"), key === (stryMutAct_9fa48("276") ? "" : (stryCov_9fa48("276"), 'unit')))) || (stryMutAct_9fa48("278") ? key !== 'value' : stryMutAct_9fa48("277") ? false : (stryCov_9fa48("277", "278"), key === (stryMutAct_9fa48("279") ? "" : (stryCov_9fa48("279"), 'value'))))))))))) {
      if (stryMutAct_9fa48("280")) {
        {}
      } else {
        stryCov_9fa48("280");
        const raw = value.value;
        if (stryMutAct_9fa48("283") ? raw != null || typeof raw !== 'number' || !Number.isFinite(raw) : stryMutAct_9fa48("282") ? false : stryMutAct_9fa48("281") ? true : (stryCov_9fa48("281", "282", "283"), (stryMutAct_9fa48("285") ? raw == null : stryMutAct_9fa48("284") ? true : (stryCov_9fa48("284", "285"), raw != null)) && (stryMutAct_9fa48("287") ? typeof raw !== 'number' && !Number.isFinite(raw) : stryMutAct_9fa48("286") ? true : (stryCov_9fa48("286", "287"), (stryMutAct_9fa48("289") ? typeof raw === 'number' : stryMutAct_9fa48("288") ? false : (stryCov_9fa48("288", "289"), typeof raw !== (stryMutAct_9fa48("290") ? "" : (stryCov_9fa48("290"), 'number')))) || (stryMutAct_9fa48("291") ? Number.isFinite(raw) : (stryCov_9fa48("291"), !Number.isFinite(raw))))))) return stryMutAct_9fa48("292") ? "Stryker was here!" : (stryCov_9fa48("292"), '');
        return stryMutAct_9fa48("293") ? `` : (stryCov_9fa48("293"), `${(stryMutAct_9fa48("296") ? raw != null : stryMutAct_9fa48("295") ? false : stryMutAct_9fa48("294") ? true : (stryCov_9fa48("294", "295", "296"), raw == null)) ? 0 : raw}${normalizeUnit(value.unit)}`);
      }
    }
    if (stryMutAct_9fa48("299") ? 'values' in value || Array.isArray(value.values) : stryMutAct_9fa48("298") ? false : stryMutAct_9fa48("297") ? true : (stryCov_9fa48("297", "298", "299"), (stryMutAct_9fa48("300") ? "" : (stryCov_9fa48("300"), 'values')) in value && Array.isArray(value.values))) return stryMutAct_9fa48("301") ? value.values.map(formatValueNode).join(', ') : (stryCov_9fa48("301"), value.values.map(formatValueNode).filter(Boolean).join(stryMutAct_9fa48("302") ? "" : (stryCov_9fa48("302"), ', ')));
    if (stryMutAct_9fa48("305") ? ('family' in value || 'defaultSize' in value) && 'corners' in value : stryMutAct_9fa48("304") ? false : stryMutAct_9fa48("303") ? true : (stryCov_9fa48("303", "304", "305"), (stryMutAct_9fa48("307") ? 'family' in value && 'defaultSize' in value : stryMutAct_9fa48("306") ? false : (stryCov_9fa48("306", "307"), (stryMutAct_9fa48("308") ? "" : (stryCov_9fa48("308"), 'family')) in value || (stryMutAct_9fa48("309") ? "" : (stryCov_9fa48("309"), 'defaultSize')) in value)) || (stryMutAct_9fa48("310") ? "" : (stryCov_9fa48("310"), 'corners')) in value)) {
      if (stryMutAct_9fa48("311")) {
        {}
      } else {
        stryCov_9fa48("311");
        return stryMutAct_9fa48("312") ? [typeof value.family === 'string' ? readableShapeFamily(value.family) : '', value.defaultSize ? formatValueNode(value.defaultSize) : '', Array.isArray(value.corners) ? value.corners.map(formatValueNode).filter(Boolean).join(', ') : ''].join(' ') : (stryCov_9fa48("312"), (stryMutAct_9fa48("313") ? [] : (stryCov_9fa48("313"), [(stryMutAct_9fa48("316") ? typeof value.family !== 'string' : stryMutAct_9fa48("315") ? false : stryMutAct_9fa48("314") ? true : (stryCov_9fa48("314", "315", "316"), typeof value.family === (stryMutAct_9fa48("317") ? "" : (stryCov_9fa48("317"), 'string')))) ? readableShapeFamily(value.family) : stryMutAct_9fa48("318") ? "Stryker was here!" : (stryCov_9fa48("318"), ''), value.defaultSize ? formatValueNode(value.defaultSize) : stryMutAct_9fa48("319") ? "Stryker was here!" : (stryCov_9fa48("319"), ''), Array.isArray(value.corners) ? stryMutAct_9fa48("320") ? value.corners.map(formatValueNode).join(', ') : (stryCov_9fa48("320"), value.corners.map(formatValueNode).filter(Boolean).join(stryMutAct_9fa48("321") ? "" : (stryCov_9fa48("321"), ', '))) : stryMutAct_9fa48("322") ? "Stryker was here!" : (stryCov_9fa48("322"), '')])).filter(Boolean).join(stryMutAct_9fa48("323") ? "" : (stryCov_9fa48("323"), ' ')));
      }
    }
    if (stryMutAct_9fa48("326") ? ('fontNames' in value || 'fontWeight' in value || 'fontSize' in value) && 'lineHeight' in value : stryMutAct_9fa48("325") ? false : stryMutAct_9fa48("324") ? true : (stryCov_9fa48("324", "325", "326"), (stryMutAct_9fa48("328") ? ('fontNames' in value || 'fontWeight' in value) && 'fontSize' in value : stryMutAct_9fa48("327") ? false : (stryCov_9fa48("327", "328"), (stryMutAct_9fa48("330") ? 'fontNames' in value && 'fontWeight' in value : stryMutAct_9fa48("329") ? false : (stryCov_9fa48("329", "330"), (stryMutAct_9fa48("331") ? "" : (stryCov_9fa48("331"), 'fontNames')) in value || (stryMutAct_9fa48("332") ? "" : (stryCov_9fa48("332"), 'fontWeight')) in value)) || (stryMutAct_9fa48("333") ? "" : (stryCov_9fa48("333"), 'fontSize')) in value)) || (stryMutAct_9fa48("334") ? "" : (stryCov_9fa48("334"), 'lineHeight')) in value)) {
      if (stryMutAct_9fa48("335")) {
        {}
      } else {
        stryCov_9fa48("335");
        return stryMutAct_9fa48("336") ? [value.fontNames ? formatValueNode(value.fontNames) : '', typeof value.fontWeight === 'number' ? String(value.fontWeight) : '', value.fontSize ? formatValueNode(value.fontSize) : '', value.lineHeight ? formatValueNode(value.lineHeight) : ''].join(' ') : (stryCov_9fa48("336"), (stryMutAct_9fa48("337") ? [] : (stryCov_9fa48("337"), [value.fontNames ? formatValueNode(value.fontNames) : stryMutAct_9fa48("338") ? "Stryker was here!" : (stryCov_9fa48("338"), ''), (stryMutAct_9fa48("341") ? typeof value.fontWeight !== 'number' : stryMutAct_9fa48("340") ? false : stryMutAct_9fa48("339") ? true : (stryCov_9fa48("339", "340", "341"), typeof value.fontWeight === (stryMutAct_9fa48("342") ? "" : (stryCov_9fa48("342"), 'number')))) ? String(value.fontWeight) : stryMutAct_9fa48("343") ? "Stryker was here!" : (stryCov_9fa48("343"), ''), value.fontSize ? formatValueNode(value.fontSize) : stryMutAct_9fa48("344") ? "Stryker was here!" : (stryCov_9fa48("344"), ''), value.lineHeight ? formatValueNode(value.lineHeight) : stryMutAct_9fa48("345") ? "Stryker was here!" : (stryCov_9fa48("345"), '')])).filter(Boolean).join(stryMutAct_9fa48("346") ? "" : (stryCov_9fa48("346"), ' ')));
      }
    }
    return stryMutAct_9fa48("347") ? "Stryker was here!" : (stryCov_9fa48("347"), '');
  }
}
function readableShapeFamily(value: string): string {
  if (stryMutAct_9fa48("348")) {
    {}
  } else {
    stryCov_9fa48("348");
    return stryMutAct_9fa48("349") ? value.replace(/^SHAPE_FAMILY_/, '').toUpperCase().replace(/_/g, ' ') : (stryCov_9fa48("349"), value.replace(stryMutAct_9fa48("350") ? /SHAPE_FAMILY_/ : (stryCov_9fa48("350"), /^SHAPE_FAMILY_/), stryMutAct_9fa48("351") ? "Stryker was here!" : (stryCov_9fa48("351"), '')).toLowerCase().replace(/_/g, stryMutAct_9fa48("352") ? "" : (stryCov_9fa48("352"), ' ')));
  }
}
function isRecord(value: unknown): value is Record<string, unknown> {
  if (stryMutAct_9fa48("353")) {
    {}
  } else {
    stryCov_9fa48("353");
    return stryMutAct_9fa48("356") ? typeof value === 'object' && value !== null || !Array.isArray(value) : stryMutAct_9fa48("355") ? false : stryMutAct_9fa48("354") ? true : (stryCov_9fa48("354", "355", "356"), (stryMutAct_9fa48("358") ? typeof value === 'object' || value !== null : stryMutAct_9fa48("357") ? true : (stryCov_9fa48("357", "358"), (stryMutAct_9fa48("360") ? typeof value !== 'object' : stryMutAct_9fa48("359") ? true : (stryCov_9fa48("359", "360"), typeof value === (stryMutAct_9fa48("361") ? "" : (stryCov_9fa48("361"), 'object')))) && (stryMutAct_9fa48("363") ? value === null : stryMutAct_9fa48("362") ? true : (stryCov_9fa48("362", "363"), value !== null)))) && (stryMutAct_9fa48("364") ? Array.isArray(value) : (stryCov_9fa48("364"), !Array.isArray(value))));
  }
}
function readFiniteNumber(value: Record<string, unknown>, key: string, fallback: number): number | null {
  if (stryMutAct_9fa48("365")) {
    {}
  } else {
    stryCov_9fa48("365");
    if (stryMutAct_9fa48("368") ? !Object.prototype.hasOwnProperty.call(value, key) && value[key] == null : stryMutAct_9fa48("367") ? false : stryMutAct_9fa48("366") ? true : (stryCov_9fa48("366", "367", "368"), (stryMutAct_9fa48("369") ? Object.prototype.hasOwnProperty.call(value, key) : (stryCov_9fa48("369"), !Object.prototype.hasOwnProperty.call(value, key))) || (stryMutAct_9fa48("371") ? value[key] != null : stryMutAct_9fa48("370") ? false : (stryCov_9fa48("370", "371"), value[key] == null)))) return fallback;
    return (stryMutAct_9fa48("374") ? typeof value[key] === 'number' || Number.isFinite(value[key]) : stryMutAct_9fa48("373") ? false : stryMutAct_9fa48("372") ? true : (stryCov_9fa48("372", "373", "374"), (stryMutAct_9fa48("376") ? typeof value[key] !== 'number' : stryMutAct_9fa48("375") ? true : (stryCov_9fa48("375", "376"), typeof value[key] === (stryMutAct_9fa48("377") ? "" : (stryCov_9fa48("377"), 'number')))) && Number.isFinite(value[key]))) ? value[key] : null;
  }
}
function normalizeUnit(unit: string): string {
  if (stryMutAct_9fa48("378")) {
    {}
  } else {
    stryCov_9fa48("378");
    if (stryMutAct_9fa48("381") ? unit !== 'DIPS' : stryMutAct_9fa48("380") ? false : stryMutAct_9fa48("379") ? true : (stryCov_9fa48("379", "380", "381"), unit === (stryMutAct_9fa48("382") ? "" : (stryCov_9fa48("382"), 'DIPS')))) return stryMutAct_9fa48("383") ? "" : (stryCov_9fa48("383"), 'dp');
    if (stryMutAct_9fa48("386") ? unit === 'POINTS' && unit === 'SP' : stryMutAct_9fa48("385") ? false : stryMutAct_9fa48("384") ? true : (stryCov_9fa48("384", "385", "386"), (stryMutAct_9fa48("388") ? unit !== 'POINTS' : stryMutAct_9fa48("387") ? false : (stryCov_9fa48("387", "388"), unit === (stryMutAct_9fa48("389") ? "" : (stryCov_9fa48("389"), 'POINTS')))) || (stryMutAct_9fa48("391") ? unit !== 'SP' : stryMutAct_9fa48("390") ? false : (stryCov_9fa48("390", "391"), unit === (stryMutAct_9fa48("392") ? "" : (stryCov_9fa48("392"), 'SP')))))) return stryMutAct_9fa48("393") ? "" : (stryCov_9fa48("393"), 'sp');
    return stryMutAct_9fa48("394") ? unit.toUpperCase() : (stryCov_9fa48("394"), unit.toLowerCase());
  }
}
function channelHex(value: number): string {
  if (stryMutAct_9fa48("395")) {
    {}
  } else {
    stryCov_9fa48("395");
    return Math.round(stryMutAct_9fa48("396") ? value / 255 : (stryCov_9fa48("396"), value * 255)).toString(16).padStart(2, stryMutAct_9fa48("397") ? "" : (stryCov_9fa48("397"), '0'));
  }
}