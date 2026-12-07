import sys
exec(open('g.py').read().replace("names=['森羅博物館','寄席','研究所','浜辺','森','町','港']","names=sys.argv[5].split(',')"))
