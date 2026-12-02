// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-b2876e219687.js');self.addEventListener('install',()=>self.skipWaiting());