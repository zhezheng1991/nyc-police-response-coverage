const config = {"mode":"oauth","appId":"cW1fgB2N4SiZAUbA","portalUrl":"https://esridevbeijing.maps.arcgis.com","redirectUri":"https://zhezheng1991.github.io/nyc-police-response-coverage/"};
const moduleIds = {"identityManager":"@arcgis/core/identity/IdentityManager.js","oauthInfo":"@arcgis/core/identity/OAuthInfo.js","config":"@arcgis/core/config.js"};
const catalog = {"en-US":{"back":"Back","cancel":"Cancel","other":"Other","aiChat":"Chat","expandAiChat":"Open Chat","collapseAiChat":"Collapse Chat","assistantLoading":"Loading AI Chat...","assistantSend":"Ask","assistantError":"AI Chat could not load: {message}","assistantMetadataError":"The agent item metadata could not be refreshed. Check Portal access and retry.","assistantDownloadError":"File could not be downloaded: {message}","assistantBuiltInAgentsUnavailable":"Navigation, Help, Layer Styling and Data Exploration are unavailable because compatible embeddings could not be loaded or generated.","assistantWorkflowsUnavailable":"{count} Agent Builder agent(s) could not start. Check the source Portal sign-in and item access, then retry.","aiChatNoAgentsAvailable":"No agents are available. Check your ArcGIS AI access and retry, or configure an Agent Builder agent.","assistantRetry":"Retry AI Chat","assistantNativeInstructionUnavailable":"The map assistants could not load the additional instructions.","assistantAgentRegistrationUnavailable":"AI Chat could not register its assistants.","assistantApprove":"Approve","assistantReject":"Reject","assistantSubmit":"Submit","assistantResponse":"Your response","assistantConfirmationRequired":"Confirmation required","assistantInputRequired":"Response required","assistantCustomChoices":"Enter choices one per line. Available choices: {choices}","assistantSignedOut":"An ArcGIS sign-in is required to use AI Chat.","assistantWorkflowPreparing":"Preparing Agent Builder agent.","assistantWorkflowSelecting":"Selecting relevant prior tool results.","assistantWorkflowSelected":"Selected {count} prior tool result(s).","assistantWorkflowReplaying":"Replaying selected feature queries for agent context.","assistantWorkflowGenerating":"Generating typed agent inputs.","assistantWorkflowMissingInput":"Could not resolve prior tool data ({message}). Running the original assigned task.","assistantWorkflowInputReady":"Agent input ready; public variable overrides: {keys}.","assistantWorkflowNoOverrides":"none","assistantWorkflowEmptyResponse":"The runtime completed without returning a visible response.","assistantWorkflowStarted":"Agent started.","assistantWorkflowResumed":"Agent resumed after human input.","assistantWorkflowPaused":"Agent paused for human input.","assistantWorkflowCompleted":"Agent completed ({status}).","assistantWorkflowCancelled":"Agent was cancelled.","assistantWorkflowFailed":"Agent failed: {message}","assistantWorkflowNodeRetry":"Retrying node {label} ({attempt}/{max}).","assistantWorkflowNodeStarted":"Running node {label}.","assistantWorkflowNodeCompleted":"Node {label} completed ({status}).","assistantWorkflowNodeFailed":"Node {label} failed: {message}","assistantWorkflowModelStarted":"Calling the agent model.","assistantWorkflowModelCompleted":"Agent model responded.","assistantWorkflowModelFailed":"Agent model failed: {message}","assistantWorkflowToolStarted":"Calling tool {name}.","assistantWorkflowToolCompleted":"Tool {name} completed.","assistantWorkflowToolFailed":"Tool call failed: {message}","assistantWorkflowToolRejected":"Tool call rejected: {message}","assistantWorkflowSkillLoaded":"Skill {name} loaded.","assistantWorkflowMcpConnected":"MCP tool connection established.","assistantWorkflowMcpFailed":"MCP tool connection failed: {message}","reading":"Reading…","mapReplacedContent":"Content cleared after the map was replaced. This block can be edited.","readAt":"Read {time}","staleError":"Stale — {message}","unavailableError":"Unavailable — {message}","targetValue":"Target {value}","changeFrom":"Change from {label}","noFeaturesMatch":"No features match.","total":"Total","all":"All","appLoadError":"This app could not load: {message}","moduleLoaderUnavailable":"The ArcGIS module loader is unavailable.","collapsePanel":"Collapse {title}","collapseUntitledPanel":"Collapse panel","expandPanel":"Expand {title}","expandUntitledPanel":"Expand panel","pauseSteps":"Pause","playSteps":"Play through each step","rangeMaximum":"{label}, maximum","rangeMinimum":"{label}, minimum","stopTour":"Stop tour","tourPlaces":"Tour these places","noSavedPlaces":"This map has no saved bookmarks or slides.","noPlaces":"No features with a location match this source.","switchToDarkMode":"Switch to dark mode","switchToLightMode":"Switch to light mode"},"zh-CN":{"back":"返回","cancel":"Cancel","other":"Other","aiChat":"Chat","expandAiChat":"打开 Chat","collapseAiChat":"收起 Chat","assistantLoading":"正在加载 AI Chat…","assistantSend":"提问","assistantError":"无法加载 AI Chat：{message}","assistantMetadataError":"The agent item metadata could not be refreshed. Check Portal access and retry.","assistantDownloadError":"File could not be downloaded: {message}","assistantBuiltInAgentsUnavailable":"Navigation, Help, Layer Styling and Data Exploration are unavailable because compatible embeddings could not be loaded or generated.","assistantWorkflowsUnavailable":"有 {count} 个 Agent Builder 智能体无法启动。请检查来源 Portal 的登录状态和内容访问权限后重试。","aiChatNoAgentsAvailable":"没有可用的智能体。请检查 ArcGIS AI 权限后重试，或配置 Agent Builder 智能体。","assistantRetry":"重试 AI Chat","assistantNativeInstructionUnavailable":"地图助手无法加载追加指令。","assistantAgentRegistrationUnavailable":"AI Chat 无法注册助手。","assistantApprove":"Approve","assistantReject":"Reject","assistantSubmit":"Submit","assistantResponse":"Your response","assistantConfirmationRequired":"Confirmation required","assistantInputRequired":"Response required","assistantCustomChoices":"Enter choices one per line. Available choices: {choices}","assistantSignedOut":"An ArcGIS sign-in is required to use AI Chat.","assistantWorkflowPreparing":"Preparing Agent Builder agent.","assistantWorkflowSelecting":"Selecting relevant prior tool results.","assistantWorkflowSelected":"Selected {count} prior tool result(s).","assistantWorkflowReplaying":"Replaying selected feature queries for agent context.","assistantWorkflowGenerating":"Generating typed agent inputs.","assistantWorkflowMissingInput":"Could not resolve prior tool data ({message}). Running the original assigned task.","assistantWorkflowInputReady":"Agent input ready; public variable overrides: {keys}.","assistantWorkflowNoOverrides":"none","assistantWorkflowEmptyResponse":"The runtime completed without returning a visible response.","assistantWorkflowStarted":"Agent started.","assistantWorkflowResumed":"Agent resumed after human input.","assistantWorkflowPaused":"Agent paused for human input.","assistantWorkflowCompleted":"Agent completed ({status}).","assistantWorkflowCancelled":"Agent was cancelled.","assistantWorkflowFailed":"Agent failed: {message}","assistantWorkflowNodeRetry":"Retrying node {label} ({attempt}/{max}).","assistantWorkflowNodeStarted":"Running node {label}.","assistantWorkflowNodeCompleted":"Node {label} completed ({status}).","assistantWorkflowNodeFailed":"Node {label} failed: {message}","assistantWorkflowModelStarted":"Calling the agent model.","assistantWorkflowModelCompleted":"Agent model responded.","assistantWorkflowModelFailed":"Agent model failed: {message}","assistantWorkflowToolStarted":"Calling tool {name}.","assistantWorkflowToolCompleted":"Tool {name} completed.","assistantWorkflowToolFailed":"Tool call failed: {message}","assistantWorkflowToolRejected":"Tool call rejected: {message}","assistantWorkflowSkillLoaded":"Skill {name} loaded.","assistantWorkflowMcpConnected":"MCP tool connection established.","assistantWorkflowMcpFailed":"MCP tool connection failed: {message}","reading":"Reading…","mapReplacedContent":"Content cleared after the map was replaced. This block can be edited.","readAt":"Read {time}","staleError":"Stale — {message}","unavailableError":"Unavailable — {message}","targetValue":"Target {value}","changeFrom":"Change from {label}","noFeaturesMatch":"No features match.","total":"Total","all":"All","appLoadError":"This app could not load: {message}","moduleLoaderUnavailable":"The ArcGIS module loader is unavailable.","collapsePanel":"Collapse {title}","collapseUntitledPanel":"Collapse panel","expandPanel":"Expand {title}","expandUntitledPanel":"Expand panel","pauseSteps":"Pause","playSteps":"Play through each step","rangeMaximum":"{label}, maximum","rangeMinimum":"{label}, minimum","stopTour":"Stop tour","tourPlaces":"Tour these places","noSavedPlaces":"This map has no saved bookmarks or slides.","noPlaces":"No features with a location match this source.","switchToDarkMode":"Switch to dark mode","switchToLightMode":"Switch to light mode"}};
const locale = document.documentElement.lang || 'en-US';
const messages = catalog[locale] ?? catalog[locale.split('-', 1)[0]] ?? catalog['en-US'];

function showFailure(error) {
  const node = document.getElementById('app-error');
  if (!node) return;
  node.hidden = false;
  node.textContent = error instanceof Error ? error.message : String(error);
}

// Without a deployment portal, the App's own portal from app.json, as an export would name it.
async function appPortalUrl() {
  try {
    const response = await fetch('./app.json', { cache: 'no-store' });
    const value = (await response.json())?.nova?.origin?.portalUrl;
    if (typeof value !== 'string' || !value.trim()) return undefined;
    return value.trim().replace(/\/sharing(?:\/rest)?\/?$/i, '').replace(/\/+$/, '');
  } catch {
    return undefined;
  }
}

async function start() {
  const loader = globalThis.$arcgis;
  if (!loader || typeof loader.import !== 'function') {
    throw new Error(messages.moduleLoaderUnavailable);
  }
  const esriConfig = await loader.import(moduleIds.config);
  const portalUrl = config.portalUrl ?? (await appPortalUrl());
  // Item ids, helper services and the basemap gallery resolve against this portal in both modes.
  if (portalUrl) esriConfig.portalUrl = portalUrl;
  if (config.mode === 'public') {
    await import("./runtime.js");
    return;
  }
  const [IdentityManager, OAuthInfo] = await Promise.all([
    loader.import(moduleIds.identityManager),
    loader.import(moduleIds.oauthInfo),
  ]);
  IdentityManager.registerOAuthInfos([
    new OAuthInfo({
      appId: config.appId,
      portalUrl,
      redirectUri: config.redirectUri,
      popup: false,
    }),
  ]);
  const sharingUrl = portalUrl.replace(/\/+$/, '') + '/sharing';
  try {
    await IdentityManager.checkSignInStatus(sharingUrl);
  } catch {
    await IdentityManager.getCredential(sharingUrl);
    location.reload();
    return;
  }
  await import("./runtime.js");
}

void start().catch(showFailure);
