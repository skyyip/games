// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-63802ef769ff.js');self.addEventListener('install',()=>self.skipWaiting());