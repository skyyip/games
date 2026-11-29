// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-05628e94e13f.js');self.addEventListener('install',()=>self.skipWaiting());