// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ff75954925df.js');self.addEventListener('install',()=>self.skipWaiting());