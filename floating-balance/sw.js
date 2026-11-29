// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-497ba705bbb0.js');self.addEventListener('install',()=>self.skipWaiting());