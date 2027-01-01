// Independent C++17 numerical reference for the educational cleanroom models.
// This is not CFD, calibration, or a validated facility design. All test inputs
// are explicitly synthetic. See the browser/JS model and Python solver.
#include <algorithm>
#include <array>
#include <cmath>
#include <iomanip>
#include <iostream>
#include <limits>
#include <stdexcept>
#include <string>
using Mat=std::array<std::array<double,3>,3>;
Mat eye(){return {{{1,0,0},{0,1,0},{0,0,1}}};}
Mat multiply(const Mat&a,const Mat&b){Mat c{};for(int i=0;i<3;i++)for(int j=0;j<3;j++)for(int k=0;k<3;k++)c[i][j]+=a[i][k]*b[k][j];return c;}
Mat scale(Mat a,double s){for(auto &r:a)for(double &v:r)v*=s;return a;}
Mat add(Mat a,const Mat&b){for(int i=0;i<3;i++)for(int j=0;j<3;j++)a[i][j]+=b[i][j];return a;}
double norm(const Mat&a){double n=0;for(const auto&r:a){double s=0;for(double v:r)s+=std::abs(v);n=std::max(n,s);}return n;}
// Matrix exponential of affine augmented-state generator; scale matrix norm
// down, compute a convergent Taylor series, and square back. Different solver
// than the JavaScript operator-splitting approximation.
Mat exponential(Mat a){int n=norm(a)>.5?static_cast<int>(std::ceil(std::log2(norm(a)/.5))):0;a=scale(a,std::ldexp(1.,-n));Mat out=eye(),term=eye();for(int k=1;k<=24;k++){term=scale(multiply(term,a),1./k);out=add(out,term);}for(int i=0;i<n;i++)out=multiply(out,out);return out;}
struct Zone{double va,vb,a,b,sa,sb,qa,qb,ea,eb,exchange,door,begin,end,speed,duration;};
struct Result{double a,b,energy;};
void step(double&a,double&b,const Zone&p,double q,double dt){
 if(dt<=0)return;
 double S=std::max({1.,std::abs(a),std::abs(b),p.sa/p.va*dt,p.sb/p.vb*dt});
 Mat m={{{-(p.qa*p.speed*p.ea+q)/p.va,q/p.va,p.sa/(p.va*S)},
         {q/p.vb,-(p.qb*p.speed*p.eb+q)/p.vb,p.sb/(p.vb*S)},
         {0,0,0}}};
 auto E=exponential(scale(m,dt));double na=E[0][0]*a+E[0][1]*b+E[0][2]*S,nb=E[1][0]*a+E[1][1]*b+E[1][2]*S;a=na;b=nb;
}
Result zones(const Zone&p){double a=p.a,b=p.b,before=std::clamp(p.begin,0.,p.duration),after=std::clamp(p.end,before,p.duration);step(a,b,p,p.exchange,before);step(a,b,p,p.exchange+p.door,after-before);step(a,b,p,p.exchange,p.duration-after);return {a,b,std::pow(p.speed,3)};}
struct Scalar{double area,density,count,liters,confidence,speed,inlet,efficiency;};
std::array<double,5> simple(const Scalar&p){return {std::exp(-p.area*p.density),p.count/(p.liters/1000),-std::log(1-p.confidence)/(p.liters/1000),std::pow(p.speed,3),p.inlet*(1-p.efficiency)};}
bool close(double a,double b){return std::abs(a-b)<=1e-9*std::max(1.,std::abs(b));}
void require(bool b,const char*msg){if(!b)throw std::runtime_error(msg);}
void selfTest(){
 auto E=exponential(Mat{{{-.2,0,0},{0,-1.3,0},{0,0,0}}});
 require(close(E[0][0],std::exp(-.2))&&close(E[1][1],std::exp(-1.3))&&close(E[2][2],1.),"matrix exponential");
 Zone p{100,60,220,1300,0,0,0,0,0,0,8,18,2,3,1,8};auto r=zones(p);
 require(close(r.a*100+r.b*60,p.a*100+p.b*60),"particle conservation");
 p.a=p.b=400.;r=zones(p);require(close(r.a,400)&&close(r.b,400),"stationary uniform initial condition");
 p={100,60,5000,2000,2000,600,20,30,.95,.98,0,0,2,3,.8,9};r=zones(p);
 double ra=p.qa*p.speed*p.ea/p.va,rb=p.qb*p.speed*p.eb/p.vb,sa=p.sa/p.va/ra,sb=p.sb/p.vb/rb;
 require(close(r.a,sa+(p.a-sa)*std::exp(-ra*p.duration))&&close(r.b,sb+(p.b-sb)*std::exp(-rb*p.duration)),"decoupled analytic concentration");
 auto a=simple({1,.3,35,10,.95,.8,100000,.9997});
 require(close(a[0],.7408182206817179)&&close(a[1],3500)&&close(a[2],299.573227355399)&&close(a[3],.512)&&close(a[4],30.),"scalar reference calculations");
 std::cerr<<"5 independent C++ reference self-tests passed.\n";
}
int main(int argc,char**argv){
 try{
  if(argc>1&&std::string(argv[1])=="--self-test"){selfTest();return 0;}
  std::cout<<std::setprecision(17);
  char c;while(std::cin>>c){
   if(c=='S'){Scalar p{};if(!(std::cin>>p.area>>p.density>>p.count>>p.liters>>p.confidence>>p.speed>>p.inlet>>p.efficiency))return 2;auto a=simple(p);for(size_t i=0;i<a.size();i++)std::cout<<(i?" ":"")<<a[i];std::cout<<"\n";}
   else if(c=='Z'){Zone p{};if(!(std::cin>>p.va>>p.vb>>p.a>>p.b>>p.sa>>p.sb>>p.qa>>p.qb>>p.ea>>p.eb>>p.exchange>>p.door>>p.begin>>p.end>>p.speed>>p.duration))return 2;auto r=zones(p);std::cout<<r.a<<' '<<r.b<<' '<<r.energy<<"\n";}
   else return 2;
  }
 }catch(const std::exception&e){std::cerr<<e.what()<<'\n';return 1;}
 return 0;
}
