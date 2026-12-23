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
import type { ExtractionDiagnostics, ExtractionPageDiagnostic, ExtractionRouteDiagnostic } from '../types.js';
export function createEmptyExtractionDiagnostics(): ExtractionDiagnostics {
  if (stryMutAct_9fa48("0")) {
    {}
  } else {
    stryCov_9fa48("0");
    return stryMutAct_9fa48("1") ? {} : (stryCov_9fa48("1"), {
      totalPages: 0,
      totalRoutes: 0,
      pagesExtractedThroughJson: 0,
      pagesExtractedThroughDomFallback: 0,
      pagesWhereJsonFailed: 0,
      jsonFallbackRoutes: 0,
      pagesAcceptedFromDirectJson: 0,
      pagesAcceptedFromNetworkJson: 0,
      pagesAcceptedFromDomFallback: 0,
      pagesFailed: 0,
      routesWhereDirectJsonFailed: 0,
      routesWhereNetworkJsonFailed: 0,
      routesWhereDomFallbackFailed: 0,
      pagesWithUnknownChunkTypes: 0,
      pagesWithUnknownResourceTypes: 0,
      unknownChunkCount: 0,
      unknownResourceTypeCount: 0,
      unknownJsonResourceCount: 0,
      pagesWithTokenTables: 0,
      tokenTablesRequested: 0,
      tokenTablesResolved: 0,
      tokenTablesDecoded: 0,
      tokenTablesSuccessfullyRendered: 0,
      tokenTablesRenderedAsPlaceholder: 0,
      tokenTablesUnsupportedSchema: 0,
      tokenTablesFailedToRender: 0,
      tokenTablesRenderedFromInline: 0,
      tokenTablesMissingRequestedTokenSets: 0,
      tokenContextDiagnosticsRecorded: 0,
      tokenTablesUsingFallbackContext: 0,
      tokenTablesWithMultipleContextVariants: 0,
      tokenTablesWithUnresolvedTokens: 0,
      statusTablesRequested: 0,
      statusTablesResolved: 0,
      statusTablesDecoded: 0,
      statusTablesRendered: 0,
      statusTablesRenderedAsPlaceholder: 0,
      unsupportedStatusTableSchemaCount: 0,
      resourceChunksRequested: 0,
      resourceChunksResolved: 0,
      resourceChunksDecoded: 0,
      resourceChunksRendered: 0,
      resourceChunksPlaceholder: 0,
      pagesWithSuspiciouslyShortMarkdown: 0,
      pagesWithNoSections: 0,
      pagesWithNoHeadings: 0,
      imageCount: 0,
      videoCount: 0,
      unresolvedResourceCount: 0,
      rawJsonDebugFilesWritten: 0,
      sourcePagesSelected: 0,
      sourcePagesAttempted: 0,
      sourcePagesSucceeded: 0,
      sourcePagesFailed: 0,
      virtualPagesPlanned: 0,
      virtualPagesSaved: 0,
      virtualPagesFailed: 0,
      cachePagesSaved: 0,
      routeDiagnostics: stryMutAct_9fa48("2") ? ["Stryker was here"] : (stryCov_9fa48("2"), []),
      pageDiagnostics: stryMutAct_9fa48("3") ? ["Stryker was here"] : (stryCov_9fa48("3"), [])
    });
  }
}
export function pushPageDiagnostic(diagnostics: ExtractionDiagnostics, pageDiagnostic: ExtractionPageDiagnostic): void {
  if (stryMutAct_9fa48("4")) {
    {}
  } else {
    stryCov_9fa48("4");
    stryMutAct_9fa48("5") ? diagnostics.totalPages -= 1 : (stryCov_9fa48("5"), diagnostics.totalPages += 1);
    diagnostics.pageDiagnostics.push(pageDiagnostic);
    // Page-level content quality metrics — authoritative source is page diagnostics
    if (stryMutAct_9fa48("9") ? pageDiagnostic.markdownLength >= 80 : stryMutAct_9fa48("8") ? pageDiagnostic.markdownLength <= 80 : stryMutAct_9fa48("7") ? false : stryMutAct_9fa48("6") ? true : (stryCov_9fa48("6", "7", "8", "9"), pageDiagnostic.markdownLength < 80)) stryMutAct_9fa48("10") ? diagnostics.pagesWithSuspiciouslyShortMarkdown -= 1 : (stryCov_9fa48("10"), diagnostics.pagesWithSuspiciouslyShortMarkdown += 1);
    if (stryMutAct_9fa48("12") ? false : stryMutAct_9fa48("11") ? true : (stryCov_9fa48("11", "12"), pageDiagnostic.noSections)) stryMutAct_9fa48("13") ? diagnostics.pagesWithNoSections -= 1 : (stryCov_9fa48("13"), diagnostics.pagesWithNoSections += 1);
    if (stryMutAct_9fa48("15") ? false : stryMutAct_9fa48("14") ? true : (stryCov_9fa48("14", "15"), pageDiagnostic.noHeadings)) stryMutAct_9fa48("16") ? diagnostics.pagesWithNoHeadings -= 1 : (stryCov_9fa48("16"), diagnostics.pagesWithNoHeadings += 1);
    stryMutAct_9fa48("17") ? diagnostics.imageCount -= pageDiagnostic.imageCount : (stryCov_9fa48("17"), diagnostics.imageCount += pageDiagnostic.imageCount);
    stryMutAct_9fa48("18") ? diagnostics.videoCount -= pageDiagnostic.videoCount : (stryCov_9fa48("18"), diagnostics.videoCount += pageDiagnostic.videoCount);
    stryMutAct_9fa48("19") ? diagnostics.unresolvedResourceCount -= pageDiagnostic.unresolvedResourceCount : (stryCov_9fa48("19"), diagnostics.unresolvedResourceCount += pageDiagnostic.unresolvedResourceCount);
    // Route-level metrics (token tables, status tables, context diagnostics) are
    // intentionally NOT aggregated here — they are counted exclusively in
    // pushRouteDiagnostic to avoid double-counting for accepted pages.
  }
}
export function pushRouteDiagnostic(diagnostics: ExtractionDiagnostics, routeDiagnostic: ExtractionRouteDiagnostic): void {
  if (stryMutAct_9fa48("20")) {
    {}
  } else {
    stryCov_9fa48("20");
    stryMutAct_9fa48("21") ? diagnostics.totalRoutes -= 1 : (stryCov_9fa48("21"), diagnostics.totalRoutes += 1);
    diagnostics.routeDiagnostics.push(routeDiagnostic);
    if (stryMutAct_9fa48("24") ? routeDiagnostic.finalMethod !== 'json' : stryMutAct_9fa48("23") ? false : stryMutAct_9fa48("22") ? true : (stryCov_9fa48("22", "23", "24"), routeDiagnostic.finalMethod === (stryMutAct_9fa48("25") ? "" : (stryCov_9fa48("25"), 'json')))) stryMutAct_9fa48("26") ? diagnostics.pagesExtractedThroughJson -= 1 : (stryCov_9fa48("26"), diagnostics.pagesExtractedThroughJson += 1);
    if (stryMutAct_9fa48("29") ? routeDiagnostic.finalMethod !== 'dom' : stryMutAct_9fa48("28") ? false : stryMutAct_9fa48("27") ? true : (stryCov_9fa48("27", "28", "29"), routeDiagnostic.finalMethod === (stryMutAct_9fa48("30") ? "" : (stryCov_9fa48("30"), 'dom')))) stryMutAct_9fa48("31") ? diagnostics.pagesExtractedThroughDomFallback -= 1 : (stryCov_9fa48("31"), diagnostics.pagesExtractedThroughDomFallback += 1);
    if (stryMutAct_9fa48("34") ? routeDiagnostic.sourceUsed !== 'direct-json' : stryMutAct_9fa48("33") ? false : stryMutAct_9fa48("32") ? true : (stryCov_9fa48("32", "33", "34"), routeDiagnostic.sourceUsed === (stryMutAct_9fa48("35") ? "" : (stryCov_9fa48("35"), 'direct-json')))) stryMutAct_9fa48("36") ? diagnostics.pagesAcceptedFromDirectJson -= 1 : (stryCov_9fa48("36"), diagnostics.pagesAcceptedFromDirectJson += 1);
    if (stryMutAct_9fa48("39") ? routeDiagnostic.sourceUsed !== 'network-json' : stryMutAct_9fa48("38") ? false : stryMutAct_9fa48("37") ? true : (stryCov_9fa48("37", "38", "39"), routeDiagnostic.sourceUsed === (stryMutAct_9fa48("40") ? "" : (stryCov_9fa48("40"), 'network-json')))) stryMutAct_9fa48("41") ? diagnostics.pagesAcceptedFromNetworkJson -= 1 : (stryCov_9fa48("41"), diagnostics.pagesAcceptedFromNetworkJson += 1);
    if (stryMutAct_9fa48("44") ? routeDiagnostic.sourceUsed !== 'dom-fallback' : stryMutAct_9fa48("43") ? false : stryMutAct_9fa48("42") ? true : (stryCov_9fa48("42", "43", "44"), routeDiagnostic.sourceUsed === (stryMutAct_9fa48("45") ? "" : (stryCov_9fa48("45"), 'dom-fallback')))) stryMutAct_9fa48("46") ? diagnostics.pagesAcceptedFromDomFallback -= 1 : (stryCov_9fa48("46"), diagnostics.pagesAcceptedFromDomFallback += 1);
    if (stryMutAct_9fa48("49") ? routeDiagnostic.sourceUsed !== 'failed' : stryMutAct_9fa48("48") ? false : stryMutAct_9fa48("47") ? true : (stryCov_9fa48("47", "48", "49"), routeDiagnostic.sourceUsed === (stryMutAct_9fa48("50") ? "" : (stryCov_9fa48("50"), 'failed')))) stryMutAct_9fa48("51") ? diagnostics.pagesFailed -= 1 : (stryCov_9fa48("51"), diagnostics.pagesFailed += 1);
    if (stryMutAct_9fa48("54") ? routeDiagnostic.directJsonAttempted || !routeDiagnostic.directJsonSucceeded : stryMutAct_9fa48("53") ? false : stryMutAct_9fa48("52") ? true : (stryCov_9fa48("52", "53", "54"), routeDiagnostic.directJsonAttempted && (stryMutAct_9fa48("55") ? routeDiagnostic.directJsonSucceeded : (stryCov_9fa48("55"), !routeDiagnostic.directJsonSucceeded)))) stryMutAct_9fa48("56") ? diagnostics.routesWhereDirectJsonFailed -= 1 : (stryCov_9fa48("56"), diagnostics.routesWhereDirectJsonFailed += 1);
    if (stryMutAct_9fa48("59") ? routeDiagnostic.networkJsonAttempted || !routeDiagnostic.networkJsonSucceeded : stryMutAct_9fa48("58") ? false : stryMutAct_9fa48("57") ? true : (stryCov_9fa48("57", "58", "59"), routeDiagnostic.networkJsonAttempted && (stryMutAct_9fa48("60") ? routeDiagnostic.networkJsonSucceeded : (stryCov_9fa48("60"), !routeDiagnostic.networkJsonSucceeded)))) stryMutAct_9fa48("61") ? diagnostics.routesWhereNetworkJsonFailed -= 1 : (stryCov_9fa48("61"), diagnostics.routesWhereNetworkJsonFailed += 1);
    if (stryMutAct_9fa48("64") ? routeDiagnostic.domFallbackAttempted || !routeDiagnostic.domFallbackSucceeded : stryMutAct_9fa48("63") ? false : stryMutAct_9fa48("62") ? true : (stryCov_9fa48("62", "63", "64"), routeDiagnostic.domFallbackAttempted && (stryMutAct_9fa48("65") ? routeDiagnostic.domFallbackSucceeded : (stryCov_9fa48("65"), !routeDiagnostic.domFallbackSucceeded)))) stryMutAct_9fa48("66") ? diagnostics.routesWhereDomFallbackFailed -= 1 : (stryCov_9fa48("66"), diagnostics.routesWhereDomFallbackFailed += 1);
    if (stryMutAct_9fa48("69") ? routeDiagnostic.directJsonAttempted || !routeDiagnostic.directJsonSucceeded : stryMutAct_9fa48("68") ? false : stryMutAct_9fa48("67") ? true : (stryCov_9fa48("67", "68", "69"), routeDiagnostic.directJsonAttempted && (stryMutAct_9fa48("70") ? routeDiagnostic.directJsonSucceeded : (stryCov_9fa48("70"), !routeDiagnostic.directJsonSucceeded)))) stryMutAct_9fa48("71") ? diagnostics.pagesWhereJsonFailed -= 1 : (stryCov_9fa48("71"), diagnostics.pagesWhereJsonFailed += 1);
    if (stryMutAct_9fa48("74") ? routeDiagnostic.directJsonAttempted || !routeDiagnostic.directJsonSucceeded : stryMutAct_9fa48("73") ? false : stryMutAct_9fa48("72") ? true : (stryCov_9fa48("72", "73", "74"), routeDiagnostic.directJsonAttempted && (stryMutAct_9fa48("75") ? routeDiagnostic.directJsonSucceeded : (stryCov_9fa48("75"), !routeDiagnostic.directJsonSucceeded)))) stryMutAct_9fa48("76") ? diagnostics.jsonFallbackRoutes -= 1 : (stryCov_9fa48("76"), diagnostics.jsonFallbackRoutes += 1);
    if (stryMutAct_9fa48("80") ? routeDiagnostic.unknownChunkTypes.length <= 0 : stryMutAct_9fa48("79") ? routeDiagnostic.unknownChunkTypes.length >= 0 : stryMutAct_9fa48("78") ? false : stryMutAct_9fa48("77") ? true : (stryCov_9fa48("77", "78", "79", "80"), routeDiagnostic.unknownChunkTypes.length > 0)) stryMutAct_9fa48("81") ? diagnostics.pagesWithUnknownChunkTypes -= 1 : (stryCov_9fa48("81"), diagnostics.pagesWithUnknownChunkTypes += 1);
    if (stryMutAct_9fa48("85") ? routeDiagnostic.unknownResourceTypes.length <= 0 : stryMutAct_9fa48("84") ? routeDiagnostic.unknownResourceTypes.length >= 0 : stryMutAct_9fa48("83") ? false : stryMutAct_9fa48("82") ? true : (stryCov_9fa48("82", "83", "84", "85"), routeDiagnostic.unknownResourceTypes.length > 0)) stryMutAct_9fa48("86") ? diagnostics.pagesWithUnknownResourceTypes -= 1 : (stryCov_9fa48("86"), diagnostics.pagesWithUnknownResourceTypes += 1);
    stryMutAct_9fa48("87") ? diagnostics.unknownChunkCount -= routeDiagnostic.unknownChunkTypes.length : (stryCov_9fa48("87"), diagnostics.unknownChunkCount += routeDiagnostic.unknownChunkTypes.length);
    stryMutAct_9fa48("88") ? diagnostics.unknownResourceTypeCount -= routeDiagnostic.unknownResourceTypes.length : (stryCov_9fa48("88"), diagnostics.unknownResourceTypeCount += routeDiagnostic.unknownResourceTypes.length);
    stryMutAct_9fa48("89") ? diagnostics.unknownJsonResourceCount -= routeDiagnostic.unknownJsonResourceCount ?? 0 : (stryCov_9fa48("89"), diagnostics.unknownJsonResourceCount += stryMutAct_9fa48("90") ? routeDiagnostic.unknownJsonResourceCount && 0 : (stryCov_9fa48("90"), routeDiagnostic.unknownJsonResourceCount ?? 0));
    if (stryMutAct_9fa48("94") ? routeDiagnostic.tokenTables <= 0 : stryMutAct_9fa48("93") ? routeDiagnostic.tokenTables >= 0 : stryMutAct_9fa48("92") ? false : stryMutAct_9fa48("91") ? true : (stryCov_9fa48("91", "92", "93", "94"), routeDiagnostic.tokenTables > 0)) stryMutAct_9fa48("95") ? diagnostics.pagesWithTokenTables -= 1 : (stryCov_9fa48("95"), diagnostics.pagesWithTokenTables += 1);
    stryMutAct_9fa48("96") ? diagnostics.tokenTablesRequested -= routeDiagnostic.tokenTablesRequested ?? routeDiagnostic.tokenTables : (stryCov_9fa48("96"), diagnostics.tokenTablesRequested += stryMutAct_9fa48("97") ? routeDiagnostic.tokenTablesRequested && routeDiagnostic.tokenTables : (stryCov_9fa48("97"), routeDiagnostic.tokenTablesRequested ?? routeDiagnostic.tokenTables));
    stryMutAct_9fa48("98") ? diagnostics.tokenTablesResolved -= routeDiagnostic.tokenTablesResolved ?? 0 : (stryCov_9fa48("98"), diagnostics.tokenTablesResolved += stryMutAct_9fa48("99") ? routeDiagnostic.tokenTablesResolved && 0 : (stryCov_9fa48("99"), routeDiagnostic.tokenTablesResolved ?? 0));
    stryMutAct_9fa48("100") ? diagnostics.tokenTablesDecoded -= routeDiagnostic.tokenTablesDecoded ?? 0 : (stryCov_9fa48("100"), diagnostics.tokenTablesDecoded += stryMutAct_9fa48("101") ? routeDiagnostic.tokenTablesDecoded && 0 : (stryCov_9fa48("101"), routeDiagnostic.tokenTablesDecoded ?? 0));
    stryMutAct_9fa48("102") ? diagnostics.tokenTablesSuccessfullyRendered -= routeDiagnostic.tokenTablesRendered : (stryCov_9fa48("102"), diagnostics.tokenTablesSuccessfullyRendered += routeDiagnostic.tokenTablesRendered);
    stryMutAct_9fa48("103") ? diagnostics.tokenTablesRenderedAsPlaceholder -= routeDiagnostic.tokenTablesRenderedAsPlaceholder ?? 0 : (stryCov_9fa48("103"), diagnostics.tokenTablesRenderedAsPlaceholder += stryMutAct_9fa48("104") ? routeDiagnostic.tokenTablesRenderedAsPlaceholder && 0 : (stryCov_9fa48("104"), routeDiagnostic.tokenTablesRenderedAsPlaceholder ?? 0));
    stryMutAct_9fa48("105") ? diagnostics.tokenTablesUnsupportedSchema -= routeDiagnostic.tokenTablesUnsupportedSchema ?? 0 : (stryCov_9fa48("105"), diagnostics.tokenTablesUnsupportedSchema += stryMutAct_9fa48("106") ? routeDiagnostic.tokenTablesUnsupportedSchema && 0 : (stryCov_9fa48("106"), routeDiagnostic.tokenTablesUnsupportedSchema ?? 0));
    stryMutAct_9fa48("107") ? diagnostics.tokenTablesFailedToRender -= Math.max(0, routeDiagnostic.tokenTables - routeDiagnostic.tokenTablesRendered) : (stryCov_9fa48("107"), diagnostics.tokenTablesFailedToRender += stryMutAct_9fa48("108") ? Math.min(0, routeDiagnostic.tokenTables - routeDiagnostic.tokenTablesRendered) : (stryCov_9fa48("108"), Math.max(0, stryMutAct_9fa48("109") ? routeDiagnostic.tokenTables + routeDiagnostic.tokenTablesRendered : (stryCov_9fa48("109"), routeDiagnostic.tokenTables - routeDiagnostic.tokenTablesRendered))));
    stryMutAct_9fa48("110") ? diagnostics.tokenTablesRenderedFromInline -= routeDiagnostic.tokenTablesRenderedFromInline ?? 0 : (stryCov_9fa48("110"), diagnostics.tokenTablesRenderedFromInline += stryMutAct_9fa48("111") ? routeDiagnostic.tokenTablesRenderedFromInline && 0 : (stryCov_9fa48("111"), routeDiagnostic.tokenTablesRenderedFromInline ?? 0));
    stryMutAct_9fa48("112") ? diagnostics.tokenTablesMissingRequestedTokenSets -= routeDiagnostic.missingRequestedTokenSets.length : (stryCov_9fa48("112"), diagnostics.tokenTablesMissingRequestedTokenSets += routeDiagnostic.missingRequestedTokenSets.length);
    stryMutAct_9fa48("113") ? diagnostics.statusTablesRequested -= routeDiagnostic.statusTablesRequested ?? 0 : (stryCov_9fa48("113"), diagnostics.statusTablesRequested += stryMutAct_9fa48("114") ? routeDiagnostic.statusTablesRequested && 0 : (stryCov_9fa48("114"), routeDiagnostic.statusTablesRequested ?? 0));
    stryMutAct_9fa48("115") ? diagnostics.statusTablesResolved -= routeDiagnostic.statusTablesResolved ?? 0 : (stryCov_9fa48("115"), diagnostics.statusTablesResolved += stryMutAct_9fa48("116") ? routeDiagnostic.statusTablesResolved && 0 : (stryCov_9fa48("116"), routeDiagnostic.statusTablesResolved ?? 0));
    stryMutAct_9fa48("117") ? diagnostics.statusTablesDecoded -= routeDiagnostic.statusTablesDecoded ?? 0 : (stryCov_9fa48("117"), diagnostics.statusTablesDecoded += stryMutAct_9fa48("118") ? routeDiagnostic.statusTablesDecoded && 0 : (stryCov_9fa48("118"), routeDiagnostic.statusTablesDecoded ?? 0));
    stryMutAct_9fa48("119") ? diagnostics.statusTablesRendered -= routeDiagnostic.statusTablesRendered ?? 0 : (stryCov_9fa48("119"), diagnostics.statusTablesRendered += stryMutAct_9fa48("120") ? routeDiagnostic.statusTablesRendered && 0 : (stryCov_9fa48("120"), routeDiagnostic.statusTablesRendered ?? 0));
    stryMutAct_9fa48("121") ? diagnostics.statusTablesRenderedAsPlaceholder -= routeDiagnostic.statusTablesRenderedAsPlaceholder ?? 0 : (stryCov_9fa48("121"), diagnostics.statusTablesRenderedAsPlaceholder += stryMutAct_9fa48("122") ? routeDiagnostic.statusTablesRenderedAsPlaceholder && 0 : (stryCov_9fa48("122"), routeDiagnostic.statusTablesRenderedAsPlaceholder ?? 0));
    stryMutAct_9fa48("123") ? diagnostics.unsupportedStatusTableSchemaCount -= routeDiagnostic.unsupportedStatusTableSchemaCount ?? 0 : (stryCov_9fa48("123"), diagnostics.unsupportedStatusTableSchemaCount += stryMutAct_9fa48("124") ? routeDiagnostic.unsupportedStatusTableSchemaCount && 0 : (stryCov_9fa48("124"), routeDiagnostic.unsupportedStatusTableSchemaCount ?? 0));
    stryMutAct_9fa48("125") ? diagnostics.resourceChunksRequested -= routeDiagnostic.resourceChunksRequested ?? 0 : (stryCov_9fa48("125"), diagnostics.resourceChunksRequested += stryMutAct_9fa48("126") ? routeDiagnostic.resourceChunksRequested && 0 : (stryCov_9fa48("126"), routeDiagnostic.resourceChunksRequested ?? 0));
    stryMutAct_9fa48("127") ? diagnostics.resourceChunksResolved -= routeDiagnostic.resourceChunksResolved ?? 0 : (stryCov_9fa48("127"), diagnostics.resourceChunksResolved += stryMutAct_9fa48("128") ? routeDiagnostic.resourceChunksResolved && 0 : (stryCov_9fa48("128"), routeDiagnostic.resourceChunksResolved ?? 0));
    stryMutAct_9fa48("129") ? diagnostics.resourceChunksDecoded -= routeDiagnostic.resourceChunksDecoded ?? 0 : (stryCov_9fa48("129"), diagnostics.resourceChunksDecoded += stryMutAct_9fa48("130") ? routeDiagnostic.resourceChunksDecoded && 0 : (stryCov_9fa48("130"), routeDiagnostic.resourceChunksDecoded ?? 0));
    stryMutAct_9fa48("131") ? diagnostics.resourceChunksRendered -= routeDiagnostic.resourceChunksRendered ?? 0 : (stryCov_9fa48("131"), diagnostics.resourceChunksRendered += stryMutAct_9fa48("132") ? routeDiagnostic.resourceChunksRendered && 0 : (stryCov_9fa48("132"), routeDiagnostic.resourceChunksRendered ?? 0));
    stryMutAct_9fa48("133") ? diagnostics.resourceChunksPlaceholder -= routeDiagnostic.resourceChunksPlaceholder ?? 0 : (stryCov_9fa48("133"), diagnostics.resourceChunksPlaceholder += stryMutAct_9fa48("134") ? routeDiagnostic.resourceChunksPlaceholder && 0 : (stryCov_9fa48("134"), routeDiagnostic.resourceChunksPlaceholder ?? 0));
    stryMutAct_9fa48("135") ? diagnostics.tokenContextDiagnosticsRecorded -= routeDiagnostic.tokenContextDiagnostics?.length ?? 0 : (stryCov_9fa48("135"), diagnostics.tokenContextDiagnosticsRecorded += stryMutAct_9fa48("136") ? routeDiagnostic.tokenContextDiagnostics?.length && 0 : (stryCov_9fa48("136"), (stryMutAct_9fa48("137") ? routeDiagnostic.tokenContextDiagnostics.length : (stryCov_9fa48("137"), routeDiagnostic.tokenContextDiagnostics?.length)) ?? 0));
    stryMutAct_9fa48("138") ? diagnostics.tokenTablesUsingFallbackContext -= routeDiagnostic.tokenContextDiagnostics?.filter(entry => entry.usedFallbackContext).length ?? 0 : (stryCov_9fa48("138"), diagnostics.tokenTablesUsingFallbackContext += stryMutAct_9fa48("139") ? routeDiagnostic.tokenContextDiagnostics?.filter(entry => entry.usedFallbackContext).length && 0 : (stryCov_9fa48("139"), (stryMutAct_9fa48("141") ? routeDiagnostic.tokenContextDiagnostics.filter(entry => entry.usedFallbackContext).length : stryMutAct_9fa48("140") ? routeDiagnostic.tokenContextDiagnostics.length : (stryCov_9fa48("140", "141"), routeDiagnostic.tokenContextDiagnostics?.filter(stryMutAct_9fa48("142") ? () => undefined : (stryCov_9fa48("142"), entry => entry.usedFallbackContext)).length)) ?? 0));
    stryMutAct_9fa48("143") ? diagnostics.tokenTablesWithMultipleContextVariants -= routeDiagnostic.tokenContextDiagnostics?.filter(entry => entry.multipleContextVariantsAvailable).length ?? 0 : (stryCov_9fa48("143"), diagnostics.tokenTablesWithMultipleContextVariants += stryMutAct_9fa48("144") ? routeDiagnostic.tokenContextDiagnostics?.filter(entry => entry.multipleContextVariantsAvailable).length && 0 : (stryCov_9fa48("144"), (stryMutAct_9fa48("146") ? routeDiagnostic.tokenContextDiagnostics.filter(entry => entry.multipleContextVariantsAvailable).length : stryMutAct_9fa48("145") ? routeDiagnostic.tokenContextDiagnostics.length : (stryCov_9fa48("145", "146"), routeDiagnostic.tokenContextDiagnostics?.filter(stryMutAct_9fa48("147") ? () => undefined : (stryCov_9fa48("147"), entry => entry.multipleContextVariantsAvailable)).length)) ?? 0));
    stryMutAct_9fa48("148") ? diagnostics.tokenTablesWithUnresolvedTokens -= routeDiagnostic.tokenContextDiagnostics?.filter(entry => entry.unresolvedTokenCount > 0).length ?? 0 : (stryCov_9fa48("148"), diagnostics.tokenTablesWithUnresolvedTokens += stryMutAct_9fa48("149") ? routeDiagnostic.tokenContextDiagnostics?.filter(entry => entry.unresolvedTokenCount > 0).length && 0 : (stryCov_9fa48("149"), (stryMutAct_9fa48("151") ? routeDiagnostic.tokenContextDiagnostics.filter(entry => entry.unresolvedTokenCount > 0).length : stryMutAct_9fa48("150") ? routeDiagnostic.tokenContextDiagnostics.length : (stryCov_9fa48("150", "151"), routeDiagnostic.tokenContextDiagnostics?.filter(stryMutAct_9fa48("152") ? () => undefined : (stryCov_9fa48("152"), entry => stryMutAct_9fa48("156") ? entry.unresolvedTokenCount <= 0 : stryMutAct_9fa48("155") ? entry.unresolvedTokenCount >= 0 : stryMutAct_9fa48("154") ? false : stryMutAct_9fa48("153") ? true : (stryCov_9fa48("153", "154", "155", "156"), entry.unresolvedTokenCount > 0))).length)) ?? 0));
    stryMutAct_9fa48("157") ? diagnostics.rawJsonDebugFilesWritten -= routeDiagnostic.rawJsonDebugFilesWritten ?? 0 : (stryCov_9fa48("157"), diagnostics.rawJsonDebugFilesWritten += stryMutAct_9fa48("158") ? routeDiagnostic.rawJsonDebugFilesWritten && 0 : (stryCov_9fa48("158"), routeDiagnostic.rawJsonDebugFilesWritten ?? 0));
  }
}
export type SourceVirtualPageCounters = {
  sourcePagesAttempted: number;
  sourcePagesSucceeded: number;
  sourcePagesFailed: number;
  virtualPagesPlanned: number;
  virtualPagesSaved: number;
  virtualPagesFailed: number;
  cachePagesSaved: number;
};

/**
 * Groups route diagnostics by the source route they came from (sourceRoute for tab-split virtual
 * pages, otherwise the diagnostic's own path) to separate "site routes attempted" from "cache files
 * written" — one source route can expand into multiple virtual/cache pages via tab-splitting.
 * Entries with `skippedReason` were never attempted (dropped by maxPages or missing a page
 * reference) and are excluded from every counter here.
 */
export function computeSourceAndVirtualPageCounters(routeDiagnostics: ExtractionRouteDiagnostic[]): SourceVirtualPageCounters {
  if (stryMutAct_9fa48("159")) {
    {}
  } else {
    stryCov_9fa48("159");
    const bySource = new Map<string, ExtractionRouteDiagnostic[]>();
    for (const diagnostic of routeDiagnostics) {
      if (stryMutAct_9fa48("160")) {
        {}
      } else {
        stryCov_9fa48("160");
        if (stryMutAct_9fa48("162") ? false : stryMutAct_9fa48("161") ? true : (stryCov_9fa48("161", "162"), diagnostic.skippedReason)) continue;
        const key = stryMutAct_9fa48("163") ? diagnostic.sourceRoute && diagnostic.path : (stryCov_9fa48("163"), diagnostic.sourceRoute ?? diagnostic.path);
        const list = bySource.get(key);
        if (stryMutAct_9fa48("165") ? false : stryMutAct_9fa48("164") ? true : (stryCov_9fa48("164", "165"), list)) list.push(diagnostic);else bySource.set(key, stryMutAct_9fa48("166") ? [] : (stryCov_9fa48("166"), [diagnostic]));
      }
    }
    let sourcePagesSucceeded = 0;
    let sourcePagesFailed = 0;
    let virtualPagesPlanned = 0;
    let virtualPagesSaved = 0;
    let virtualPagesFailed = 0;
    for (const list of bySource.values()) {
      if (stryMutAct_9fa48("167")) {
        {}
      } else {
        stryCov_9fa48("167");
        stryMutAct_9fa48("168") ? virtualPagesPlanned -= list.length : (stryCov_9fa48("168"), virtualPagesPlanned += list.length);
        const saved = stryMutAct_9fa48("169") ? list.length : (stryCov_9fa48("169"), list.filter(stryMutAct_9fa48("170") ? () => undefined : (stryCov_9fa48("170"), d => stryMutAct_9fa48("173") ? d.sourceUsed !== 'failed' || d.sourceUsed !== 'skipped' : stryMutAct_9fa48("172") ? false : stryMutAct_9fa48("171") ? true : (stryCov_9fa48("171", "172", "173"), (stryMutAct_9fa48("175") ? d.sourceUsed === 'failed' : stryMutAct_9fa48("174") ? true : (stryCov_9fa48("174", "175"), d.sourceUsed !== (stryMutAct_9fa48("176") ? "" : (stryCov_9fa48("176"), 'failed')))) && (stryMutAct_9fa48("178") ? d.sourceUsed === 'skipped' : stryMutAct_9fa48("177") ? true : (stryCov_9fa48("177", "178"), d.sourceUsed !== (stryMutAct_9fa48("179") ? "" : (stryCov_9fa48("179"), 'skipped'))))))).length);
        const failed = stryMutAct_9fa48("180") ? list.length : (stryCov_9fa48("180"), list.filter(stryMutAct_9fa48("181") ? () => undefined : (stryCov_9fa48("181"), d => stryMutAct_9fa48("184") ? d.sourceUsed !== 'failed' : stryMutAct_9fa48("183") ? false : stryMutAct_9fa48("182") ? true : (stryCov_9fa48("182", "183", "184"), d.sourceUsed === (stryMutAct_9fa48("185") ? "" : (stryCov_9fa48("185"), 'failed'))))).length);
        stryMutAct_9fa48("186") ? virtualPagesSaved -= saved : (stryCov_9fa48("186"), virtualPagesSaved += saved);
        stryMutAct_9fa48("187") ? virtualPagesFailed -= failed : (stryCov_9fa48("187"), virtualPagesFailed += failed);
        if (stryMutAct_9fa48("191") ? saved <= 0 : stryMutAct_9fa48("190") ? saved >= 0 : stryMutAct_9fa48("189") ? false : stryMutAct_9fa48("188") ? true : (stryCov_9fa48("188", "189", "190", "191"), saved > 0)) stryMutAct_9fa48("192") ? sourcePagesSucceeded -= 1 : (stryCov_9fa48("192"), sourcePagesSucceeded += 1);else if (stryMutAct_9fa48("196") ? failed <= 0 : stryMutAct_9fa48("195") ? failed >= 0 : stryMutAct_9fa48("194") ? false : stryMutAct_9fa48("193") ? true : (stryCov_9fa48("193", "194", "195", "196"), failed > 0)) stryMutAct_9fa48("197") ? sourcePagesFailed -= 1 : (stryCov_9fa48("197"), sourcePagesFailed += 1);
      }
    }
    return stryMutAct_9fa48("198") ? {} : (stryCov_9fa48("198"), {
      sourcePagesAttempted: bySource.size,
      sourcePagesSucceeded,
      sourcePagesFailed,
      virtualPagesPlanned,
      virtualPagesSaved,
      virtualPagesFailed,
      cachePagesSaved: virtualPagesSaved
    });
  }
}