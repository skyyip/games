// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-136e809a16dc.js');self.addEventListener('install',()=>self.skipWaiting());